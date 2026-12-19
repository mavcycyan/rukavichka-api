import type { QueryInterface } from 'sequelize';

// The tables of the first release. PostgreSQL runs several statements of one query in one transaction
export async function up({ sequelize }: QueryInterface) {
  await sequelize.query(`
    CREATE TABLE groups (
      id serial PRIMARY KEY,
      name varchar(255) NOT NULL,
      slug varchar(255) NOT NULL DEFAULT '',
      type varchar(255) NOT NULL DEFAULT 'students',
      age varchar(255) NOT NULL DEFAULT '',
      monthly_fee integer NOT NULL DEFAULT 0,
      schedule integer[] NOT NULL DEFAULT ARRAY[]::integer[],
      "time" varchar(255) NOT NULL DEFAULT '',
      color varchar(7) NOT NULL DEFAULT '#d62f3c'
    );

    CREATE TABLE users (
      id serial PRIMARY KEY,
      name varchar(255) NOT NULL,
      login varchar(255) CONSTRAINT users_login_key UNIQUE,
      password_hash varchar(255),
      token_version integer NOT NULL DEFAULT 0,
      role_id smallint NOT NULL,
      group_id integer REFERENCES groups (id) ON UPDATE CASCADE ON DELETE SET NULL,
      birthday date,
      phone varchar(255) NOT NULL DEFAULT '',
      address varchar(255) NOT NULL DEFAULT '',
      email varchar(255) NOT NULL DEFAULT '',
      inactive smallint NOT NULL DEFAULT 0,
      start_date date,
      parent_name varchar(255) NOT NULL DEFAULT '',
      parent_phone varchar(255) NOT NULL DEFAULT '',
      monthly_fee integer,
      fee_note varchar(255) NOT NULL DEFAULT '',
      trainer_notes text NOT NULL DEFAULT '',
      "position" varchar(255) NOT NULL DEFAULT '',
      sick_days_per_year integer NOT NULL DEFAULT 0,
      vacation_days_per_year integer NOT NULL DEFAULT 0,
      sick_days_left integer NOT NULL DEFAULT 0,
      vacation_days_left integer NOT NULL DEFAULT 0,
      leave_renewed_at date
    );

    CREATE TABLE salary_history (
      id serial PRIMARY KEY,
      user_id integer NOT NULL REFERENCES users (id) ON UPDATE CASCADE ON DELETE CASCADE,
      from_month char(7) NOT NULL,
      amount integer NOT NULL
    );
    CREATE UNIQUE INDEX salary_history_user_id_from_month ON salary_history (user_id, from_month);

    CREATE TABLE group_trainers (
      group_id integer REFERENCES groups (id) ON UPDATE CASCADE ON DELETE CASCADE,
      user_id integer REFERENCES users (id) ON UPDATE CASCADE ON DELETE CASCADE,
      PRIMARY KEY (group_id, user_id)
    );

    CREATE TABLE payments (
      id serial PRIMARY KEY,
      student_id integer NOT NULL REFERENCES users (id) ON UPDATE CASCADE ON DELETE CASCADE,
      year smallint NOT NULL,
      month smallint NOT NULL,
      paid integer NOT NULL DEFAULT 0,
      required integer NOT NULL DEFAULT 0
    );
    CREATE UNIQUE INDEX payments_student_id_year_month ON payments (student_id, year, month);

    CREATE TABLE attendance (
      id serial PRIMARY KEY,
      student_id integer NOT NULL REFERENCES users (id) ON UPDATE CASCADE ON DELETE CASCADE,
      date date NOT NULL,
      status varchar(20) NOT NULL,
      note varchar(1000) NOT NULL DEFAULT ''
    );
    CREATE UNIQUE INDEX attendance_student_id_date ON attendance (student_id, date);

    CREATE TABLE holidays (
      date date PRIMARY KEY,
      name varchar(255) NOT NULL
    );

    CREATE TABLE staff_absences (
      id serial PRIMARY KEY,
      user_id integer NOT NULL REFERENCES users (id) ON UPDATE CASCADE ON DELETE CASCADE,
      date date NOT NULL,
      type varchar(20) NOT NULL
    );
    CREATE UNIQUE INDEX staff_absences_user_id_date ON staff_absences (user_id, date);

    CREATE TABLE inventory_categories (
      id serial PRIMARY KEY,
      name varchar(255) NOT NULL,
      icon varchar(32) NOT NULL DEFAULT '🥊',
      description varchar(1000) NOT NULL DEFAULT ''
    );

    CREATE TABLE inventory_items (
      id serial PRIMARY KEY,
      category_id integer NOT NULL REFERENCES inventory_categories (id) ON UPDATE CASCADE ON DELETE CASCADE,
      name varchar(255) NOT NULL,
      number varchar(255) NOT NULL DEFAULT '',
      manufacturer varchar(255) NOT NULL DEFAULT '',
      condition varchar(20) NOT NULL DEFAULT 'new',
      note varchar(1000) NOT NULL DEFAULT ''
    );
  `);
}

export async function down({ sequelize }: QueryInterface) {
  await sequelize.query(`
    DROP TABLE inventory_items, inventory_categories, staff_absences, holidays,
      attendance, payments, group_trainers, salary_history, users, groups;
  `);
}
