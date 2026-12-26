const users = [
    { id: 1, name: 'Ada', email: 'ada@example.com', passwordHash: '$2b$10$abcdefghijklmnopqrstuv', role: 'admin' },
    { id: 2, name: 'Bo', email: 'bo@example.com', passwordHash: '$2b$10$zyxwvutsrqponmlkjihgfe', role: 'member' },
    { id: 3, name: 'Cy', email: 'cy@example.com', passwordHash: '$2b$10$0123456789abcdefghijkl', role: 'member' },
];
const teams = [{ id: 1, name: 'Core', ownerId: 1 }, { id: 2, name: 'Web', ownerId: 2 }];
const projects = [{ id: 1, name: 'Atlas', teamId: 1 }, { id: 2, name: 'Beacon', teamId: 1 }, { id: 3, name: 'Comet', teamId: 2 }];
module.exports = { users, teams, projects };
