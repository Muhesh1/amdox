import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.pdfgen import canvas

class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_elements(num_pages)
            super().showPage()
        super().save()

    def draw_page_elements(self, page_count):
        if self._pageNumber == 1:
            return  # Skip headers/footers on title page
            
        self.saveState()
        self.setFont("Helvetica", 8)
        self.setFillColor(colors.HexColor("#64748B"))
        
        # Header text and thin dividing line
        self.drawString(54, 750, "NexusHR: Full-Stack HRMS Project Report")
        self.setStrokeColor(colors.HexColor("#E2E8F0"))
        self.setLineWidth(0.5)
        self.line(54, 742, 558, 742)
        
        # Footer text, dynamic page counter and line
        text = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(558, 40, text)
        self.drawString(54, 40, "Confidential - Academic & Professional Submission")
        self.line(54, 52, 558, 52)
        self.restoreState()

def build_pdf(filename):
    # Set page margin details (0.75 inch = 54 pt)
    # Printable area: width = 504 pt, height = 684 pt
    doc = SimpleDocTemplate(
        filename,
        pagesize=letter,
        leftMargin=54,
        rightMargin=54,
        topMargin=72,
        bottomMargin=72
    )

    styles = getSampleStyleSheet()
    
    # Custom Paragraph Styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=30,
        leading=36,
        textColor=colors.HexColor('#0F172A'),
        alignment=1, # Center
        spaceAfter=10
    )
    
    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=13,
        leading=16,
        textColor=colors.HexColor('#4F46E5'),
        alignment=1, # Center
        spaceAfter=30
    )
    
    metadata_label_style = ParagraphStyle(
        'MetadataLabel',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9.5,
        leading=13,
        textColor=colors.HexColor('#475569')
    )

    metadata_val_style = ParagraphStyle(
        'MetadataVal',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=13,
        textColor=colors.HexColor('#1E293B')
    )

    h1_style = ParagraphStyle(
        'Heading1_Custom',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=18,
        leading=22,
        textColor=colors.HexColor('#0F172A'),
        spaceBefore=18,
        spaceAfter=10,
        keepWithNext=True
    )

    h2_style = ParagraphStyle(
        'Heading2_Custom',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=15,
        textColor=colors.HexColor('#4F46E5'),
        spaceBefore=12,
        spaceAfter=6,
        keepWithNext=True
    )

    body_style = ParagraphStyle(
        'Body_Custom',
        parent=styles['BodyText'],
        fontName='Helvetica',
        fontSize=9,
        leading=13.5,
        textColor=colors.HexColor('#1E293B'),
        spaceAfter=7
    )

    bullet_style = ParagraphStyle(
        'Bullet_Custom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13.5,
        textColor=colors.HexColor('#1E293B'),
        leftIndent=15,
        firstLineIndent=-10,
        spaceAfter=5
    )

    code_style = ParagraphStyle(
        'Code_Custom',
        parent=styles['Normal'],
        fontName='Courier',
        fontSize=7.5,
        leading=9.5,
        textColor=colors.HexColor('#0F172A'),
        backColor=colors.HexColor('#F8FAFC'),
        borderColor=colors.HexColor('#E2E8F0'),
        borderWidth=0.5,
        borderPadding=6,
        spaceBefore=5,
        spaceAfter=8
    )

    table_cell_hdr = ParagraphStyle(
        'TableCellHdr',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8.5,
        leading=10,
        textColor=colors.HexColor('#1E293B')
    )

    table_cell_body = ParagraphStyle(
        'TableCellBody',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8,
        leading=10.5,
        textColor=colors.HexColor('#334155')
    )

    table_cell_code = ParagraphStyle(
        'TableCellCode',
        parent=styles['Normal'],
        fontName='Courier-Bold',
        fontSize=8,
        leading=9.5,
        textColor=colors.HexColor('#4F46E5')
    )

    story = []

    # ================= PAGE 1: TITLE PAGE =================
    story.append(Spacer(1, 100))
    story.append(Paragraph("NexusHR", title_style))
    story.append(Paragraph("A Complete Full-Stack Human Resource Management System", subtitle_style))
    story.append(Spacer(1, 40))
    
    # Tech Stack Badges
    tech_data = [
        [Paragraph("<b>Backend Architecture:</b>", metadata_label_style), Paragraph("Java 17 / Spring Boot 3.3.0 / Spring Security / JWT", metadata_val_style)],
        [Paragraph("<b>Frontend Portal:</b>", metadata_label_style), Paragraph("React.js / React Router v6 / Axios / Bootstrap 5", metadata_val_style)],
        [Paragraph("<b>Database System:</b>", metadata_label_style), Paragraph("MySQL Database Server (Relational Design)", metadata_val_style)],
        [Paragraph("<b>Build Systems:</b>", metadata_label_style), Paragraph("Maven (Backend), Vite (Frontend Client)", metadata_val_style)]
    ]
    tech_table = Table(tech_data, colWidths=[130, 374])
    tech_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(tech_table)
    story.append(Spacer(1, 120))
    
    # Metadata Info Table
    meta_data = [
        [Paragraph("<b>Document Title:</b>", metadata_label_style), Paragraph("Complete Software Project Report", metadata_val_style)],
        [Paragraph("<b>Submission Date:</b>", metadata_label_style), Paragraph("June 23, 2026", metadata_val_style)],
        [Paragraph("<b>Project Category:</b>", metadata_label_style), Paragraph("Enterprise Web Application (Full-Stack)", metadata_val_style)],
        [Paragraph("<b>Target Environment:</b>", metadata_label_style), Paragraph("Development & Production Ready", metadata_val_style)]
    ]
    meta_table = Table(meta_data, colWidths=[130, 374])
    meta_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(meta_table)
    story.append(PageBreak())

    # ================= PAGE 2: PROJECT OVERVIEW & ARCHITECTURE =================
    story.append(Paragraph("1. Executive Project Overview", h1_style))
    story.append(Paragraph(
        "<b>NexusHR</b> is a corporate-grade, secure, and responsive Human Resource Management System (HRMS). "
        "The system aims to streamline HR operations by consolidating employee registries, structured department alignment, "
        "leave approval cycles, and daily attendance logs into a single, unified digital hub. Built on a fully decoupled "
        "Client-Server architecture, NexusHR ensures fast response times, modular maintenance, and enterprise security compliance.",
        body_style
    ))
    
    story.append(Paragraph("1.1 Core System Modules", h2_style))
    story.append(Paragraph("&bull; <b>Authentication & RBAC</b>: Secures endpoints with JSON Web Tokens (JWT) and validates role scopes (ADMIN, HR, EMPLOYEE) with BCrypt password hashing.", bullet_style))
    story.append(Paragraph("&bull; <b>Employee Management</b>: Provides complete CRUD capabilities, advanced directory searching, and automatic provision of user login accounts during employee registration.", bullet_style))
    story.append(Paragraph("&bull; <b>Department alignment</b>: Tracks departments, details, and dynamic headcount aggregations.", bullet_style))
    story.append(Paragraph("&bull; <b>Leave Approval Workflows</b>: Allows employees to submit leave requests and tracks statuses (PENDING, APPROVED, REJECTED) with administrative approval buttons.", bullet_style))
    story.append(Paragraph("&bull; <b>Attendance sheet</b>: Logs check-in and check-out times, calculating tardiness status based on a configurable 9:00 AM cutoff.", bullet_style))
    story.append(Paragraph("&bull; <b>Executive Dashboards</b>: Delivers role-customized metrics cards (headcount, leave stats, and attendance percentages) for Admin, HR, and Employees.", bullet_style))

    story.append(Paragraph("1.2 System Architecture Diagram", h2_style))
    story.append(Paragraph(
        "The web application relies on a decoupled structure: "
        "the React.js Single Page Application (SPA) runs independently and calls REST APIs over HTTPS on the Spring Boot backend. "
        "The backend implements standard security filters, communicates with the MySQL database using Spring Data JPA, and returns formatted JSON data.",
        body_style
    ))
    
    arch_details = (
        "                    +-----------------------+\n"
        "                    |  React.js Frontend    |\n"
        "                    |  (Port: 5173 / Vite)  |\n"
        "                    +-----------+-----------+\n"
        "                                |\n"
        "                   REST calls   |   JSON Response\n"
        "                   (CORS Auth)  |  (with JWT)\n"
        "                                v\n"
        "                    +-----------+-----------+\n"
        "                    |  Spring Boot Backend  |\n"
        "                    |   (Port: 8080 / MVC)  |\n"
        "                    +-----------+-----------+\n"
        "                                |\n"
        "                  Spring Data   |   JPA Mappings\n"
        "                   Hibernate    |  (MySQL Dialect)\n"
        "                                v\n"
        "                    +-----------+-----------+\n"
        "                    |   MySQL Database      |\n"
        "                    |   (Port: 3306 / DB)   |\n"
        "                    +-----------------------+"
    )
    story.append(Paragraph(arch_details.replace("\n", "<br/>").replace(" ", "&nbsp;"), code_style))
    story.append(PageBreak())

    # ================= PAGE 3: DATABASE DESIGN =================
    story.append(Paragraph("2. Database Schema & Mappings", h1_style))
    story.append(Paragraph(
        "NexusHR maps corporate metadata using a highly consistent relational schema. "
        "Foreign keys map department alignments, user login links, and logs histories.",
        body_style
    ))

    # DB Schema Table
    db_headers = [Paragraph("<b>Table Name</b>", table_cell_hdr), Paragraph("<b>Columns & Constraints</b>", table_cell_hdr), Paragraph("<b>Relationship Rules</b>", table_cell_hdr)]
    db_rows = [
        db_headers,
        [
            Paragraph("<b>users</b>", table_cell_body),
            Paragraph("id (PK), name, email (UQ), password, role", table_cell_body),
            Paragraph("One-to-One to <b>employees</b> via user_id", table_cell_body)
        ],
        [
            Paragraph("<b>departments</b>", table_cell_body),
            Paragraph("id (PK), name, description (TEXT)", table_cell_body),
            Paragraph("One-to-Many to <b>employees</b> (ON DELETE SET NULL)", table_cell_body)
        ],
        [
            Paragraph("<b>employees</b>", table_cell_body),
            Paragraph("id (PK), employee_code (UQ), first_name, last_name, email (UQ), phone, gender, dob, designation, salary, joining_date, address, department_id (FK), user_id (FK)", table_cell_body),
            Paragraph("Many-to-One to <b>departments</b><br/>One-to-One to <b>users</b>", table_cell_body)
        ],
        [
            Paragraph("<b>leave_requests</b>", table_cell_body),
            Paragraph("id (PK), employee_id (FK), leave_type, start_date, end_date, reason (TEXT), status (PENDING, APPROVED, REJECTED)", table_cell_body),
            Paragraph("Many-to-One to <b>employees</b> (ON DELETE CASCADE)", table_cell_body)
        ],
        [
            Paragraph("<b>attendances</b>", table_cell_body),
            Paragraph("id (PK), employee_id (FK), date, check_in, check_out, status (PRESENT, LATE, ABSENT)<br/><i>Constraint: UQ(employee_id, date)</i>", table_cell_body),
            Paragraph("Many-to-One to <b>employees</b> (ON DELETE CASCADE)", table_cell_body)
        ],
    ]
    db_table = Table(db_rows, colWidths=[100, 244, 160])
    db_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#F1F5F9')),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('PADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(db_table)
    story.append(Spacer(1, 10))

    story.append(Paragraph("2.1 SQL Schema Creation Script", h2_style))
    sql_script = (
        "CREATE TABLE users (\n"
        "    id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL,\n"
        "    email VARCHAR(100) UNIQUE NOT NULL, password VARCHAR(255) NOT NULL,\n"
        "    role VARCHAR(20) NOT NULL\n"
        ");\n"
        "CREATE TABLE departments (\n"
        "    id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL,\n"
        "    description TEXT\n"
        ");\n"
        "CREATE TABLE employees (\n"
        "    id BIGINT AUTO_INCREMENT PRIMARY KEY, employee_code VARCHAR(50) UNIQUE NOT NULL,\n"
        "    first_name VARCHAR(50) NOT NULL, last_name VARCHAR(50) NOT NULL,\n"
        "    email VARCHAR(100) UNIQUE NOT NULL, phone VARCHAR(20), gender VARCHAR(10),\n"
        "    dob DATE, designation VARCHAR(100), salary DOUBLE, joining_date DATE,\n"
        "    address TEXT, department_id BIGINT, user_id BIGINT UNIQUE,\n"
        "    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,\n"
        "    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL\n"
        ");"
    )
    story.append(Paragraph(sql_script.replace("\n", "<br/>").replace(" ", "&nbsp;"), code_style))
    story.append(PageBreak())

    # ================= PAGE 4: BACKEND ARCHITECTURE & REST APIS =================
    story.append(Paragraph("3. Backend Architecture & API Specifications", h1_style))
    story.append(Paragraph(
        "The Spring Boot application implements clean architecture patterns, segregating code into "
        "Models/Entities, JPA Repositories, Business Logic Services, and REST Controllers. Security is managed stateless "
        "via a custom JWT interceptor which validates authorizations on every API call.",
        body_style
    ))

    # API Spec Table
    api_headers = [
        Paragraph("<b>Method</b>", table_cell_hdr),
        Paragraph("<b>API Endpoint</b>", table_cell_hdr),
        Paragraph("<b>Access Role</b>", table_cell_hdr),
        Paragraph("<b>Operation Description</b>", table_cell_hdr)
    ]
    api_rows = [
        api_headers,
        [Paragraph("POST", table_cell_code), Paragraph("/api/auth/register", table_cell_body), Paragraph("Public", table_cell_body), Paragraph("Register new employee user credentials", table_cell_body)],
        [Paragraph("POST", table_cell_code), Paragraph("/api/auth/login", table_cell_body), Paragraph("Public", table_cell_body), Paragraph("Authenticate and retrieve JWT token", table_cell_body)],
        
        [Paragraph("GET", table_cell_code), Paragraph("/api/employees", table_cell_body), Paragraph("ADMIN, HR", table_cell_body), Paragraph("List all employee records", table_cell_body)],
        [Paragraph("POST", table_cell_code), Paragraph("/api/employees", table_cell_body), Paragraph("ADMIN, HR", table_cell_body), Paragraph("Onboard and link new employee", table_cell_body)],
        [Paragraph("PUT", table_cell_code), Paragraph("/api/employees/{id}", table_cell_body), Paragraph("ADMIN, HR, SELF", table_cell_body), Paragraph("Update personal/job profile", table_cell_body)],
        [Paragraph("DELETE", table_cell_code), Paragraph("/api/employees/{id}", table_cell_body), Paragraph("ADMIN, HR", table_cell_body), Paragraph("Offboard employee and delete credentials", table_cell_body)],
        
        [Paragraph("GET", table_cell_code), Paragraph("/api/departments", table_cell_body), Paragraph("Authenticated", table_cell_body), Paragraph("List departments and employee count", table_cell_body)],
        [Paragraph("POST", table_cell_code), Paragraph("/api/departments", table_cell_body), Paragraph("ADMIN, HR", table_cell_body), Paragraph("Create a structural unit", table_cell_body)],
        
        [Paragraph("POST", table_cell_code), Paragraph("/api/leaves", table_cell_body), Paragraph("EMPLOYEE", table_cell_body), Paragraph("Submit a leave request", table_cell_body)],
        [Paragraph("PUT", table_cell_code), Paragraph("/api/leaves/{id}/status", table_cell_body), Paragraph("ADMIN, HR", table_cell_body), Paragraph("Approve/Reject pending leaves", table_cell_body)],
        
        [Paragraph("POST", table_cell_code), Paragraph("/api/attendance/check-in", table_cell_body), Paragraph("EMPLOYEE", table_cell_body), Paragraph("Clock in today", table_cell_body)],
        [Paragraph("POST", table_cell_code), Paragraph("/api/attendance/check-out", table_cell_body), Paragraph("EMPLOYEE", table_cell_body), Paragraph("Clock out today", table_cell_body)],
        
        [Paragraph("GET", table_cell_code), Paragraph("/api/dashboard/stats", table_cell_body), Paragraph("Authenticated", table_cell_body), Paragraph("Fetch stats dashboard per role", table_cell_body)],
    ]
    api_table = Table(api_rows, colWidths=[50, 150, 100, 204])
    api_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#F1F5F9')),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('PADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(api_table)
    story.append(PageBreak())

    # ================= PAGE 5: FRONTEND ARCHITECTURE & RUN GUIDE =================
    story.append(Paragraph("4. Frontend Client Portal & Setup Instructions", h1_style))
    story.append(Paragraph(
        "The user portal is structured as a modular React.js Single Page Application. It uses a single global "
        "<b>AuthContext</b> that tracks user credentials and permissions. "
        "Routes are restricted via a <b>ProtectedRoute</b> wrapper that reads the JWT claims.",
        body_style
    ))
    
    story.append(Paragraph("4.1 Setup & Execution Guide", h2_style))
    story.append(Paragraph(
        "Follow these instructions to run the application locally on your system:",
        body_style
    ))

    # MySQL Step
    story.append(Paragraph("<b>Step 1: Setup the Database</b>", h2_style))
    story.append(Paragraph(
        "Open a MySQL terminal and run the creation script to create the DB and configure structure:",
        body_style
    ))
    story.append(Paragraph(
        "mysql -u root -p<br/>"
        "CREATE DATABASE nexushr_db;<br/>"
        "USE nexushr_db;<br/>"
        "SOURCE path/to/schema.sql;",
        code_style
    ))

    # Backend Step
    story.append(Paragraph("<b>Step 2: Configure and Boot Backend Server</b>", h2_style))
    story.append(Paragraph(
        "Ensure database credentials match your server in nexushr-backend/src/main/resources/application.properties. "
        "Then launch the Java server using Maven in the backend root directory:",
        body_style
    ))
    story.append(Paragraph(
        "cd nexushr-backend<br/>"
        "mvn spring-boot:run",
        code_style
    ))
    story.append(Paragraph(
        "<i>Note: The Spring Boot app starts on port 8080. On boot, the data initializer auto-provisions "
        "admin@nexushr.com (pw: admin123) and hr@nexushr.com (pw: hr123) accounts in the database.</i>",
        body_style
    ))

    # Frontend Step
    story.append(Paragraph("<b>Step 3: Launch React Client Portal</b>", h2_style))
    story.append(Paragraph(
        "Navigate to the frontend directory, install package dependencies via npm, and boot Vite's dev server:",
        body_style
    ))
    story.append(Paragraph(
        "cd nexushr-frontend<br/>"
        "npm install<br/>"
        "npm run dev",
        code_style
    ))
    story.append(Paragraph(
        "<i>Note: Open http://localhost:5173 in your browser. You can log in using either the System Admin or HR credentials, "
        "or click Register to create a new Employee account.</i>",
        body_style
    ))

    doc.build(story, canvasmaker=NumberedCanvas)

if __name__ == '__main__':
    target_path = r"d:\Amdox Project\NexusHR_Project_Report.pdf"
    build_pdf(target_path)
    print("PDF Generation Completed successfully.")
