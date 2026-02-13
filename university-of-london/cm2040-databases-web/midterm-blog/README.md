# CM2040 Database Networks and the Web - Midterm Submission
## Blog Application Setup

This README provides instructions on how to set up and run the blog application.

## Installation Requirements

1. Node.js (LTS version recommended)
2. SQLite3

## Setup Instructions

1. Clone the repository to your local machine.

2. Navigate to the project directory in your terminal.

3. Install the required dependencies:
   ```
   npm install
   ```

4. Build the database:
   - For Mac or Linux:
     ```
     npm run build-db
     ```
   - For Windows:
     ```
     npm run build-db-win
     ```

5. Start the application:
   ```
   npm run start
   ```

6. Access the application in your web browser at `http://localhost:3000`

## Libraries Included with Template

- express
- ejs
- sqlite3

## Additional Libraries Used

- bcrypt
- dotenv
- express-session
- tailwindcss

## Note

The default author password is "secret". You can change this in the `.env` file if needed.
