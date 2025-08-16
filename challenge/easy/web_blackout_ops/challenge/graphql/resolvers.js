const db = require('../db/database');

const generateCode = (length = 8) => {
  return Math.random().toString(36).substring(2, 2 + length).toUpperCase();
};

const resolvers = {
  Query: { // 데이터 조회
    systemStatus: () => "OPERATIONAL",
    dataStorage: () => "84% AVAILABLE",
    powerLevel: () => "MAXIMUM",
    me: (parent, args, context) => {  // 현재 로그인된 사용자의 정보 반환
      if (!context.user) {
        return null;
      }
      return new Promise((resolve, reject) => {
        db.get(
          `SELECT * FROM users WHERE id = ?`,
          [context.user.id],
          (err, row) => {
            if (err) return reject(new Error("Database error"));
            resolve(row);
          }
        );
      });
    },
    incidentReports: (parent, args, context) => {
      if (!context.user || context.user.role !== 'admin') {
        throw new Error("Not authorized to view incident reports");
      }
      return new Promise((resolve, reject) => {
        db.all(`SELECT * FROM incidentReports`, (err, rows) => {
          if (err) return reject(new Error("Database error"));
          resolve(rows);
        });
      });
    },
    uploads: (parent, args, context) => {
      if (!context.user || !context.user.verified) {
        throw new Error("Not authorized");
      }
      return new Promise((resolve, reject) => {
        // Admins see all uploads; regular users only see their own uploads.
        if (context.user.role === 'admin') {
          db.all(`SELECT * FROM uploads`, (err, rows) => {
            if (err) return reject(new Error("Database error"));
            resolve(rows);
          });
        } else {
          db.all(`SELECT * FROM uploads WHERE uploadedBy = ?`, [context.user.id], (err, rows) => {
            if (err) return reject(new Error("Database error"));
            resolve(rows);
          });
        }
      });
    },
  },
  Mutation: { // 데이터 생성/수정/삭제 
    login: (parent, { email, password }, context) => {
      return new Promise((resolve, reject) => {
        db.get(
          `SELECT id, email, role, password, inviteCode, verified FROM users WHERE email = ?`,
          [email],
          (err, row) => {
            if (err) return reject(new Error('Database error'));
            if (!row || row.password !== password) {
              return reject(new Error('Invalid credentials'));
            }
            context.req.session.user = {
              id: row.id,
              email: row.email,
              role: row.role,
              verified: row.verified === 1,
            };
            resolve({
              id: row.id,
              email: row.email,
              role: row.role,
              inviteCode: row.inviteCode,
              verified: row.verified === 1,
            });
          }
        );
      });
    },
    submitIncidentReport: (parent, args, context) => {
      if (!context.user) {
        throw new Error("Not authenticated");
      }
      if (!context.user.verified) {
        throw new Error("Account not verified. Please verify your account before performing this action.");
      }
      if (args.evidenceUrl && !(args.evidenceUrl.startsWith("http://") || args.evidenceUrl.startsWith("https://"))) {
        throw new Error("Invalid evidence URL: must start with http:// or https://");
      }
      return new Promise((resolve, reject) => {
        const submittedAt = new Date().toISOString();
        const query = `INSERT INTO incidentReports (title, details, evidenceUrl, submittedAt) VALUES (?, ?, ?, ?)`;
        db.run(query, [args.title, args.details, args.evidenceUrl, submittedAt], function (err) {
          if (err) return reject(new Error("Database error"));
          db.get(`SELECT * FROM incidentReports WHERE id = ?`, [this.lastID], (err, row) => {
            if (err) return reject(new Error("Database error"));
            resolve(row);
            if (args.evidenceUrl) {
              db.get(
                "SELECT email, password FROM users WHERE role = 'admin' LIMIT 1",
                [],
                (err, adminUser) => {
                  if (err || !adminUser) {
                    console.error("Error fetching admin credentials:", err || "No admin user found");
                  } else {
                    const bot = require('../bot');
                    bot.visitReport(args.evidenceUrl, adminUser.email, adminUser.password)
                      .catch(err => console.error("Bot error:", err));
                  }
                }
              );
            }
          });
        });
      });
    },
    updateIncidentReportStatus: (parent, { id, status }, context) => {
      if (!context.user || context.user.role !== 'admin') {
        throw new Error("Not authorized");
      }
      return new Promise((resolve, reject) => {
        const query = `UPDATE incidentReports SET status = ? WHERE id = ?`;
        db.run(query, [status, id], function (err) {
          if (err) return reject(new Error("Database error"));
          db.get(`SELECT * FROM incidentReports WHERE id = ?`, [id], (err, row) => {
            if (err) return reject(new Error("Database error"));
            resolve(row);
          });
        });
      });
    },
    register: (parent, { email, password }, context) => {
      return new Promise((resolve, reject) => {
        if (!email.endsWith('@blackouts.htb')) {
          return reject(new Error("Email domain must be @blackouts.htb"));
        }
        const userInviteCode = generateCode(8);
        const insert = 'INSERT INTO users (email, password, role, inviteCode, verified) VALUES (?, ?, ?, ?, ?)';
        db.run(insert, [email, password, 'user', userInviteCode, 0], function (err) {
          if (err) return reject(new Error("Database error"));
          db.get(
            `SELECT id, email, role, inviteCode, verified FROM users WHERE id = ?`,
            [this.lastID],
            (err, newUser) => {
              if (err) return reject(new Error("Database error"));
              resolve({
                id: newUser.id,
                email: newUser.email,
                role: newUser.role,
                inviteCode: newUser.inviteCode,
                verified: newUser.verified === 1,
              });
            }
          );
        });
      });
    },
    verifyAccount: (parent, { inviteCode }, context) => {
      if (!context.user) {
        throw new Error("Not authenticated");
      }
      return new Promise((resolve, reject) => {
        db.get(
          `SELECT id, email, role, inviteCode, verified FROM users WHERE id = ?`,
          [context.user.id],
          (err, user) => {
            if (err) return reject(new Error("Database error"));
            if (!user) return reject(new Error("User not found"));
            if (user.verified === 1) {
              return resolve({
                id: user.id,
                email: user.email,
                role: user.role,
                inviteCode: user.inviteCode,
                verified: true,
              });
            }
            if (user.inviteCode !== inviteCode) {
              return reject(new Error("Invalid invitation code"));
            }
            db.run(`UPDATE users SET verified = 1 WHERE id = ?`, [user.id], function (err) {
              if (err) return reject(new Error("Database error"));
              context.req.session.user.verified = true;
              db.get(
                `SELECT id, email, role, inviteCode, verified FROM users WHERE id = ?`,
                [user.id],
                (err, updatedUser) => {
                  if (err) return reject(new Error("Database error"));
                  resolve({
                    id: updatedUser.id,
                    email: updatedUser.email,
                    role: updatedUser.role,
                    inviteCode: updatedUser.inviteCode,
                    verified: updatedUser.verified === 1,
                  });
                }
              );
            });
          }
        );
      });
    },
    regenerateInviteCode: (parent, args, context) => {
      if (!context.user) {
        throw new Error("Not authenticated");
      }
      if (context.user.verified) {
        throw new Error("Account already verified");
      }
      return new Promise((resolve, reject) => {
        const email = context.user.email;
        db.get(`SELECT * FROM users WHERE email = ?`, [email], (err, user) => {
          if (err) return reject(new Error("Database error"));
          if (!user) return reject(new Error("User not found"));
          const newCode = generateCode(8);
          db.run(`UPDATE users SET inviteCode = ? WHERE id = ?`, [newCode, user.id], function(err) {
            if (err) return reject(new Error("Database error"));
            db.get(`SELECT * FROM users WHERE id = ?`, [user.id], (err, updatedUser) => {
              if (err) return reject(new Error("Database error"));
              resolve(updatedUser);
            });
          });
        });
      });
    },
  },
};

module.exports = { resolvers };
