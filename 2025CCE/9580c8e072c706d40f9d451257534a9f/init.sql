
USE board_db;

CREATE TABLE IF NOT EXISTS posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    author VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS flag (
    flag VARCHAR(255) NOT NULL
);

INSERT INTO posts (title, content, author, created_at) VALUES
('Welcome to Board', 'Hello! Welcome to our board. You can read posts here.', 'admin', '2025-08-01 10:00:00'),
('About This Board', 'This is a simple board for reading posts. Enjoy your stay!', 'admin', '2025-08-02 14:30:00'),
('Board Information', 'This board contains various posts for you to read and explore.', 'admin', '2025-08-03 09:15:00'),
('Getting Started', 'Feel free to browse through the posts and discover interesting content.', 'admin', '2025-08-04 16:45:00'),
('Have Fun', 'We hope you enjoy reading the posts on this board. Happy browsing!', 'admin', '2025-08-05 11:20:00');

INSERT INTO flag (flag) VALUES
('[**REDACTED**]'); 