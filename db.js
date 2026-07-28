const initSqlJs = require('sql.js');

const SCHEMA_DESCRIPTION = `
Table: departments
  id INTEGER PRIMARY KEY
  name TEXT
  location TEXT

Table: employees
  id INTEGER PRIMARY KEY
  name TEXT
  department_id INTEGER (references departments.id)
  title TEXT
  salary INTEGER
  hire_date TEXT (format YYYY-MM-DD)

Table: projects
  id INTEGER PRIMARY KEY
  name TEXT
  department_id INTEGER (references departments.id)
  status TEXT (one of: Active, Completed, On Hold)
  budget INTEGER
  start_date TEXT (format YYYY-MM-DD)

Table: employee_projects
  employee_id INTEGER (references employees.id)
  project_id INTEGER (references projects.id)
  role TEXT
`.trim();

let dbInstance = null;

async function getDb() {
  if (dbInstance) return dbInstance;

  const SQL = await initSqlJs();
  const db = new SQL.Database();

  db.run(`
    CREATE TABLE departments (
      id INTEGER PRIMARY KEY,
      name TEXT,
      location TEXT
    );
    CREATE TABLE employees (
      id INTEGER PRIMARY KEY,
      name TEXT,
      department_id INTEGER,
      title TEXT,
      salary INTEGER,
      hire_date TEXT
    );
    CREATE TABLE projects (
      id INTEGER PRIMARY KEY,
      name TEXT,
      department_id INTEGER,
      status TEXT,
      budget INTEGER,
      start_date TEXT
    );
    CREATE TABLE employee_projects (
      employee_id INTEGER,
      project_id INTEGER,
      role TEXT
    );
  `);

  db.run(`
    INSERT INTO departments (id, name, location) VALUES
      (1, 'Engineering', 'Dublin'),
      (2, 'Marketing', 'London'),
      (3, 'Sales', 'Berlin'),
      (4, 'Customer Support', 'Dublin'),
      (5, 'HR', 'Amsterdam');
  `);

  db.run(`
    INSERT INTO employees (id, name, department_id, title, salary, hire_date) VALUES
      (1, 'Aoife Ryan', 1, 'Senior Engineer', 78000, '2019-03-14'),
      (2, 'Marcus Webb', 1, 'Engineer', 62000, '2021-06-01'),
      (3, 'Priya Nair', 1, 'Engineering Manager', 91000, '2017-11-20'),
      (4, 'James O''Connell', 2, 'Marketing Lead', 68000, '2020-01-15'),
      (5, 'Sofia Marin', 2, 'Content Strategist', 51000, '2022-04-10'),
      (6, 'Liam Byrne', 3, 'Sales Director', 95000, '2016-09-05'),
      (7, 'Chidi Okafor', 3, 'Account Executive', 58000, '2021-02-18'),
      (8, 'Emma Larsen', 3, 'Account Executive', 56000, '2022-08-30'),
      (9, 'Noah Fitzgerald', 4, 'Support Team Lead', 54000, '2019-07-22'),
      (10, 'Grace Kelly', 4, 'Support Specialist', 41000, '2023-01-09'),
      (11, 'David Chen', 4, 'Support Specialist', 42000, '2022-11-14'),
      (12, 'Isabel Rossi', 5, 'HR Manager', 65000, '2018-05-03'),
      (13, 'Tom Fischer', 5, 'Recruiter', 48000, '2023-03-27'),
      (14, 'Aisha Patel', 1, 'Engineer', 60000, '2023-09-11'),
      (15, 'Ben Sullivan', 2, 'Marketing Analyst', 47000, '2021-12-01');
  `);

  db.run(`
    INSERT INTO projects (id, name, department_id, status, budget, start_date) VALUES
      (1, 'Platform Migration', 1, 'Active', 250000, '2024-01-10'),
      (2, 'Mobile App Redesign', 1, 'Active', 180000, '2024-05-01'),
      (3, 'Brand Refresh', 2, 'Completed', 90000, '2023-06-15'),
      (4, 'Q3 Campaign', 2, 'Completed', 60000, '2023-07-01'),
      (5, 'EMEA Expansion', 3, 'Active', 300000, '2024-02-20'),
      (6, 'CRM Rollout', 3, 'On Hold', 120000, '2023-11-05'),
      (7, 'Support Chatbot Pilot', 4, 'Active', 45000, '2024-03-18'),
      (8, 'Onboarding Overhaul', 5, 'Completed', 30000, '2023-09-01');
  `);

  db.run(`
    INSERT INTO employee_projects (employee_id, project_id, role) VALUES
      (1, 1, 'Tech Lead'),
      (2, 1, 'Contributor'),
      (14, 1, 'Contributor'),
      (3, 2, 'Manager'),
      (2, 2, 'Contributor'),
      (4, 3, 'Lead'),
      (5, 3, 'Contributor'),
      (4, 4, 'Lead'),
      (15, 4, 'Analyst'),
      (6, 5, 'Sponsor'),
      (7, 5, 'Contributor'),
      (8, 5, 'Contributor'),
      (6, 6, 'Sponsor'),
      (9, 7, 'Lead'),
      (10, 7, 'Contributor'),
      (11, 7, 'Contributor'),
      (12, 8, 'Lead'),
      (13, 8, 'Contributor');
  `);

  dbInstance = db;
  return db;
}

module.exports = { getDb, SCHEMA_DESCRIPTION };
