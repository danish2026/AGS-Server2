export const slotBookingTemplate = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Booking Confirmation - AGS</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #F5F5F5;
            color: #333;
            line-height: 1.6;
        }
        
        .container {
            max-width: 600px;
            margin: 20px auto;
            background: #FFFFFF;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            overflow: hidden;
        }
        
        .header {
            background: #0F2257;
            color: white;
            padding: 30px;
            text-align: center;
        }
        
        .logo {
            font-size: 28px;
            font-weight: bold;
            margin-bottom: 10px;
        }
        
        .confirmation-status {
            background: #4CAF50;
            color: white;
            padding: 15px;
            text-align: center;
            font-size: 18px;
            font-weight: 600;
        }
        
        .confirmation-status::before {
            content: "✓ ";
            font-size: 20px;
        }
        
        .content {
            padding: 30px;
        }
        
        .section-title {
            color: #0F2257;
            font-size: 20px;
            font-weight: 600;
            margin-bottom: 20px;
            border-bottom: 2px solid #F5F5F5;
            padding-bottom: 10px;
        }
        
        .booking-details {
            background: #F5F5F5;
            border-radius: 6px;
            padding: 20px;
            margin-bottom: 30px;
        }
        
        .detail-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px 0;
            border-bottom: 1px solid #FFFFFF;
        }
        
        .detail-row:last-child {
            border-bottom: none;
        }
        
        .detail-label {
            font-weight: 600;
            color: #555;
            min-width: 120px;
        }
        
        .detail-value {
            color: #333;
            font-weight: 500;
        }
        
        .booking-id {
            font-family: 'Courier New', monospace;
            background: #0F2257;
            color: #FFFFFF;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 14px;
        }
        
        .qr-section {
            text-align: center;
            margin-top: 30px;
            padding: 20px;
            background: #F5F5F5;
            border-radius: 6px;
        }
        
        .qr-title {
            color: #555;
            margin-bottom: 15px;
            font-weight: 600;
        }
        
        .qr-code {
            display: inline-block;
            padding: 10px;
            background: #FFFFFF;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        
        .qr-code img {
            display: block;
            max-width: 150px;
            height: auto;
        }
        
        .visit-link {
            margin-top: 15px;
        }
        
        .visit-link a {
            color: #0F2257;
            text-decoration: none;
            font-size: 14px;
            word-break: break-all;
        }
        
        .visit-link a:hover {
            text-decoration: underline;
        }
        
        .uniform-guide-section {
            background: #e3f2fd;
            border: 1px solid #2196f3;
            border-radius: 6px;
            padding: 20px;
            margin: 20px 0;
            text-align: center;
        }
        
        .uniform-guide-title {
            color: #1976d2;
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 15px;
        }
        
        .uniform-guide-link {
            display: inline-block;
            background: #2196f3;
            color: white;
            padding: 12px 24px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 600;
            transition: background-color 0.3s;
        }
        
        .uniform-guide-link:hover {
            background: #1976d2;
        }
        
        .footer {
            background: #F5F5F5;
            padding: 20px 30px;
            text-align: center;
            border-top: 1px solid #F5F5F5;
            color: #666;
            font-size: 14px;
        }
        
        .important-note {
            background: #fff3cd;
            border: 1px solid #ffeaa7;
            border-radius: 6px;
            padding: 15px;
            margin: 20px 0;
            color: #856404;
        }
        
        .important-note strong {
            color: #533f03;
        }
        
        @media (max-width: 600px) {
            .container {
                margin: 10px;
                border-radius: 0;
            }
            
            .header, .content, .footer {
                padding: 20px;
            }
            
            .detail-row {
                flex-direction: column;
                align-items: flex-start;
                gap: 5px;
            }
            
            .detail-label {
                min-width: auto;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="header">
            <div class="logo">🏠 AGS</div>
            <p>Appointment & Booking System</p>
        </div>
        
        <!-- Confirmation Status -->
        <div class="confirmation-status">
            Your slot booking has been confirmed!
        </div>
        
        <!-- Main Content -->
        <div class="content">
            <h2 class="section-title">📋 Booking Details</h2>
            
            <div class="booking-details">
                <div class="detail-row">
                    <span class="detail-label">Booking ID:</span>
                    <span class="detail-value booking-id">{{BOOKING_ID}}</span>
                </div>
                
                <div class="detail-row">
                    <span class="detail-label">Student ID:</span>
                    <span class="detail-value">{{STUDENT_ID}}</span>
                </div>
                
                <div class="detail-row">
                    <span class="detail-label">Email:</span>
                    <span class="detail-value">{{EMAIL}}</span>
                </div>
                
                <div class="detail-row">
                    <span class="detail-label">Date:</span>
                    <span class="detail-value">{{DATE}}</span>
                </div>
                
                <div class="detail-row">
                    <span class="detail-label">Time Slot:</span>
                    <span class="detail-value">{{SLOT_TIME}}</span>
                </div>
                
                <div class="detail-row">
                    <span class="detail-label">Status:</span>
                    <span class="detail-value" style="color: #4CAF50; font-weight: 600;">Confirmed</span>
                </div>
            </div>
            
            <!-- Uniform Measurement Guide Section -->
            <div class="uniform-guide-section">
                <div class="uniform-guide-title">👔 Uniform Measurement Guide</div>
                <p style="margin-bottom: 15px; color: #555;">For uniform measurement guide, click the link below:</p>
                <a href="{{UNIFORM_GUIDE_URL}}" class="uniform-guide-link" target="_blank">
                    📏 View Uniform Measurement Guide
                </a>
            </div>
            
            <!-- QR Code Section -->
            <div class="qr-section">
                <div class="qr-title">📱 Quick Access QR Code</div>
                <div class="qr-code">
                    <!-- QR Code embedded as attachment -->
                    <img src="cid:qrcode" alt="QR Code" style="display: block; max-width: 150px; height: auto;" />
                </div>
                
                <div class="visit-link">
                    <a href="{{QR_CODE_URL}}" target="_blank">
                        View QR Code
                    </a>
                </div>
            </div>
        </div>
        
        <!-- Footer -->
        <div class="footer">
            <p>Thank you for choosing AGS!</p>
            <p>For support, contact us at support@ags.com or call (555) 123-4567</p>
            <p style="margin-top: 10px; font-size: 12px;">© 2025 AGS. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
`;