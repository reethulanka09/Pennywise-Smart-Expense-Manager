# Smart Expense & Budget Management

A full-stack personal finance tracker built with:
- Java 21, Spring Boot, Spring Data JPA, Bean Validation
- MySQL 8
- React + Vite + Axios
- Recharts for dashboard visualizations

## Features
- Category CRUD
- Expense CRUD with category relationship
- Monthly budgets (one per month)
- Dashboard summary: total expenses, current-month expenses, budget, remaining balance
- Monthly and category-wise analytics
- Input validation and consistent API error responses
- Responsive dashboard UI

## Requirements
1. Java 21
2. Maven 3.9+ (or use the Maven wrapper if you add one)
3. Node.js 20.19+ or 22.12+
4. MySQL 8+

## 1. Create the MySQL database
Open MySQL Workbench or the MySQL command line and execute:

```sql
CREATE DATABASE smart_expense_db;
```

## 2. Configure backend database credentials
Open:
`backend/src/main/resources/application.properties`

Change these values if your MySQL username/password differ:

```properties
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

The default config uses `root` with an empty password. Set your actual password.

## 3. Run the backend
Open the `backend` folder in IntelliJ IDEA as a Maven project. Wait for Maven dependencies to download, then open:

`src/main/java/com/expense/smartexpense/SmartExpenseApplication.java`

Click the green Run icon beside the `main` method.

Alternatively, if Maven is installed and available in your terminal, open a terminal in `backend` and run:
```bash
mvn spring-boot:run
```

Backend URL: http://localhost:8080

## 4. Run the frontend
Open a second terminal in the `frontend` folder:

```bash
npm install
npm run dev
```

Open the URL Vite prints, usually http://localhost:5173

## 5. Try the app
1. Create categories such as Food, Travel, Shopping and Bills.
2. Add expenses and select a category.
3. Set a monthly budget.
4. View the dashboard and analytics.

## API reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/categories` | List categories |
| POST | `/api/categories` | Create category |
| PUT | `/api/categories/{id}` | Update category |
| DELETE | `/api/categories/{id}` | Delete category (blocked if expenses use it) |
| GET | `/api/expenses` | List expenses |
| GET | `/api/expenses/{id}` | Get one expense |
| POST | `/api/expenses` | Create expense |
| PUT | `/api/expenses/{id}` | Update expense |
| DELETE | `/api/expenses/{id}` | Delete expense |
| GET | `/api/budgets` | List budgets |
| GET | `/api/budgets/{year}/{month}` | Get budget for month |
| PUT | `/api/budgets/{year}/{month}` | Create/update monthly budget |
| GET | `/api/dashboard/summary` | Dashboard totals |
| GET | `/api/dashboard/monthly` | Monthly spending for the last 6 months |
| GET | `/api/dashboard/categories` | Current-month category breakdown |

## Example requests

Create a category:
```json
{ "name": "Food" }
```

Create an expense:
```json
{
  "description": "Lunch",
  "amount": 250.00,
  "expenseDate": "2026-12-01",
  "categoryId": 1
}
```

Set a budget:
```json
{ "amount": 15000.00 }
```

## Notes
- Hibernate creates/updates tables automatically using `spring.jpa.hibernate.ddl-auto=update`.
- The app uses local development CORS settings for `http://localhost:5173`.
- This is a single Spring Boot application with layered architecture, not a distributed microservices deployment.


## Accounts, privacy and welcome email
- Registration: `POST /api/auth/signup`; login: `POST /api/auth/login`.
- Passwords are stored as BCrypt hashes. The API issues a signed JWT after signup/login.
- The React app stores the JWT in browser local storage and sends it as a Bearer token.
- Categories, expenses, budgets, dashboard totals and analytics are filtered by the signed-in account. A user cannot fetch another user's records by changing an ID.
- Existing records created before authentication have no owner. On the first successful signup, those unowned records are assigned to that first account. New accounts do not receive another account's data.
- A welcome email is sent after signup when SMTP is configured. Email is not configured by default; the account still registers if mail settings are absent or mail delivery fails.

### Configure welcome email with Gmail
1. Enable 2-Step Verification on the Gmail account you will send from.
2. Create a Google App Password (not your normal Gmail password).
3. Set these environment variables before starting the backend:
   - `MAIL_HOST=smtp.gmail.com`
   - `MAIL_PORT=587`
   - `MAIL_USERNAME=your-sender@gmail.com`
   - `MAIL_PASSWORD=your-16-character-app-password`
   - `MAIL_FROM=your-sender@gmail.com`
4. Restart Spring Boot. New signups will receive a Pennywise welcome email.

For local Windows CMD, set variables in the same terminal before starting IntelliJ/Maven:
```bat
set MAIL_HOST=smtp.gmail.com
set MAIL_PORT=587
set MAIL_USERNAME=your-sender@gmail.com
set MAIL_PASSWORD=your-google-app-password
set MAIL_FROM=your-sender@gmail.com
```
Then start the backend from that terminal with `mvn spring-boot:run`. Do not commit real mail credentials or JWT secrets to GitHub. For production, use HTTPS, a strong randomly generated JWT secret, secure token storage, email verification, rate limiting, and managed secret storage.
