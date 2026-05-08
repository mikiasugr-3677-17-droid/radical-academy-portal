# Radical Academy School Portal

## Complete School Management System for Radical Academy, Addis Ababa, Ethiopia

### Features

#### 1. Student Portal
- **Grade Results**: View grades from Grade 1 to current grade, organized by year and semester
- **Fee Management**: Pay fees via QR code (Telebirr, banking systems), QR expires after payment
- **Course Materials**: Access materials shared by teachers for all enrolled courses
- **Assignments**: View assignments given by teachers with submission deadlines
- **Registration**: Register for next academic year (existing students) or register as new student
- **Clubs**: Join clubs (max 2 per student), view club descriptions and events
- **Connect to Registrar**: Direct communication channel

#### 2. Finance Portal
- **Student Management**: List of students approved by registrar
- **Payment Topics**: Create custom payment categories
- **Grade-based Fees**: Set fees for each grade with multiple payment options
- **SMS/Email Notifications**: Automated notifications to parents about due payments
- **Penalty System**: Automatic penalty calculation for overdue fees
- **Staff Payroll**: Monthly payment processing for staff members

#### 3. Head Portal
- **Announcements**: Announce events and updates to students/teachers/parents
- **Grade Analysis**: Analyze student performance by grade and semester
- **Staff Meetings**: Schedule and manage staff meetings
- **Teacher Assignment**: Assign teachers to classes and courses
- **Registration Control**: Open/close registration periods
- **3 Branch Support**: Manage 3 school branches

#### 4. Registrar Portal
- **Student Registration**: Register new and existing students
- **Teacher Registration**: Register and manage teaching staff
- **Staff Registration**: Register support staff (security, cleaners, etc.)
- **Student Lists**: Generate alphabetically sorted student lists per grade/section
- **Parent Communication**: Track all parent/guardian communications
- **First-time Credentials**: Provide initial login credentials

#### 5. Teacher Portal
- **Profile Management**: View and manage teacher profile
- **Attendance**: Track student attendance
- **Calendar**: View academic calendar and schedule
- **Course Materials**: Upload and share course materials (PDFs, images, documents)
- **Assignments**: Create and upload assignments
- **Classroom Management**: Record and view student grades
- **Schedule**: View teaching schedule
- **Salary Notification**: Receive salary payment notifications

### Authentication
- **Standard Login**: All users (students, teachers, head, finance, registrar) use same login format
- **First Login Password Change**: New users must change temporary password on first login
- **Role-based Access Control**: Different modules based on user role

### Technology Stack
- **Backend**: Node.js + Express.js
- **Database**: MongoDB
- **Authentication**: JWT (JSON Web Tokens)
- **Email**: Nodemailer (Gmail SMTP)
- **SMS**: Configurable SMS provider API
- **QR Code**: QRCode generation library

### Installation

1. Clone the repository
2. Install dependencies:
   ```
   npm install
   ```

3. Create `.env` file from `.env.example` and configure:
   - MongoDB connection
   - JWT secret
   - Email credentials
   - SMS API keys

4. Start MongoDB service
5. Run server:
   ```
   npm start
   # or for development
   npm run dev
   ```

### API Endpoints Summary

#### Authentication
- `POST /api/auth/login` - Login with username and password
- `POST /api/auth/change-first-password` - Change password on first login
- `GET /api/auth/me` - Get current user info

#### Student Routes
- `GET /api/student/dashboard/:studentId`
- `GET /api/student/grades/:studentId`
- `GET /api/student/fees/:studentId`
- `GET /api/student/course-materials/:studentId`
- `GET /api/student/assignments/:studentId`
- `GET /api/student/clubs`
- `POST /api/student/club-register/:clubId`
- `GET /api/student/club-events/:studentId`
- `POST /api/student/register-next-year`

#### Teacher Routes
- `GET /api/teacher/dashboard/:teacherId`
- `GET /api/teacher/classes/:teacherId`
- `GET /api/teacher/class-students/:courseId`
- `POST /api/teacher/upload-material`
- `POST /api/teacher/create-assignment`
- `POST /api/teacher/mark-attendance`
- `GET /api/teacher/schedule/:teacherId`
- `POST /api/teacher/add-grades`
- `GET /api/teacher/salary/:teacherId`

#### Head Routes
- `GET /api/head/dashboard/:headId`
- `POST /api/head/announcement`
- `GET /api/head/grade-analysis/:grade/:semester`
- `POST /api/head/staff-meeting`
- `POST /api/head/assign-teacher`
- `POST /api/head/registration-period`

#### Finance Routes
- `GET /api/finance/dashboard/:financeId`
- `POST /api/finance/payment-topic`
- `POST /api/finance/grade-fees`
- `POST /api/finance/send-payment-details`
- `POST /api/finance/process-penalties`
- `POST /api/finance/staff-payment`

#### Registrar Routes
- `GET /api/registrar/dashboard/:registrarId`
- `POST /api/registrar/register-student`
- `POST /api/registrar/register-teacher`
- `POST /api/registrar/register-staff`
- `GET /api/registrar/student-list/:grade/:section`
- `POST /api/registrar/contact-parent`

### Database Models
- User (Base user model for all roles)
- Student
- Teacher
- Head
- Finance
- Registrar
- Course
- Assignment
- Club
- Announcement

### Usage Guide

#### For Students:
1. Login with provided username
2. Change temporary password on first login
3. Access dashboard to view grades, fees, materials, assignments
4. Register for clubs (max 2)
5. Register for next academic year during registration period
6. Pay fees via QR code

#### For Teachers:
1. Login with provided credentials
2. View assigned classes
3. Mark attendance
4. Upload course materials
5. Create and track assignments
6. Input student grades
7. View salary notifications

#### For Head:
1. Make announcements
2. Analyze student grades
3. Schedule staff meetings
4. Assign teachers to classes
5. Open/close registration periods

#### For Finance:
1. Manage student payment lists
2. Set grade-based fees
3. Send payment reminders
4. Process penalties for overdue fees
5. Process monthly staff payments

#### For Registrar:
1. Register new students and teachers
2. Register support staff
3. Generate student lists
4. Contact parents about student information
5. Track all registrations

### License
This project is proprietary to Radical Academy

### Support
For issues or inquiries, contact the development team.
