const { gql } = require('graphql-tag');

// query라는 키 고정,

const typeDefs = gql`
  type Query {  // 데이터 조회하기 위해 사용할 수 있는 유일한 진입점
    systemStatus: String
    dataStorage: String
    powerLevel: String
    me: User
    incidentReports: [IncidentReport]
    uploads: [Upload]
  }

  type User {
    id: ID!
    email: String!
    role: String!
    inviteCode: String  
    verified: Boolean!
  }

  type IncidentReport {
    id: ID!
    title: String!
    details: String!
    evidenceUrl: String
    submittedAt: String
    status: String
  }
  
  type Upload {
    id: ID!
    filename: String!
    size: Int!
    uploadDate: String!
    uploadedBy: ID!
  }

  type Mutation {
    login(email: String!, password: String!): User
    submitIncidentReport(title: String!, details: String!, evidenceUrl: String): IncidentReport
    updateIncidentReportStatus(id: ID!, status: String!): IncidentReport
    register(email: String!, password: String!): User
    verifyAccount(inviteCode: String!): User
    regenerateInviteCode: User
  }
`;

module.exports = { typeDefs };
