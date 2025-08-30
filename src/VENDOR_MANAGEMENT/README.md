# Vendor Management System

This module implements a comprehensive vendor management system based on the FM360 AI system specifications. It provides complete vendor lifecycle management from lead capture to qualification and ongoing compliance monitoring.

## Features

### 1. Vendor Types
- **Qualified Vendors**: Fully onboarded vendors with all required documents
- **Vendor Leads**: Basic contact information captured during networking/visits
- **Suspended Vendors**: Previously qualified vendors blocked due to performance/legal issues
- **Pending Approvals**: Vendors in the approval workflow

### 2. Vendor Classification
- **Primary Vendors**: Critical service providers with active contracts
- **Secondary Vendors**: Occasional or non-critical service providers

### 3. Document Management
- **KSA Vendors**: CR, VAT, Bank Details, Company Profile, Past Projects
- **Non-KSA Vendors**: Trading License, Tax Registration, Bank Details, Company Profile, Past Projects
- **Document Expiry Tracking**: Automatic monitoring and alerts

### 4. Approval Workflow
- Multi-level approval process
- Document validation with AI/OCR
- Status tracking and notifications

### 5. Vendor Manager Assignment
- Automatic assignment to creator
- Manual reassignment with reason tracking
- Performance monitoring and reporting

## API Endpoints

### Basic CRUD Operations
- `POST /vendor-management` - Create new vendor
- `GET /vendor-management` - Get all vendors with pagination/filtering
- `GET /vendor-management/:id` - Get vendor by ID
- `PATCH /vendor-management/:id` - Update vendor
- `DELETE /vendor-management/:id` - Delete vendor

### Business Logic Endpoints
- `POST /vendor-management/:id/approve` - Approve vendor
- `POST /vendor-management/:id/suspend` - Suspend vendor
- `POST /vendor-management/:id/reactivate` - Reactivate suspended vendor
- `POST /vendor-management/:id/convert-to-qualified` - Convert lead to qualified

### Query Endpoints
- `GET /vendor-management/status/:status` - Get vendors by status
- `GET /vendor-management/manager/:managerId` - Get vendors by manager
- `GET /vendor-management/expiring-documents/:days` - Get vendors with expiring documents
- `GET /vendor-management/type/qualified` - Get qualified vendors
- `GET /vendor-management/type/leads` - Get vendor leads
- `GET /vendor-management/type/suspended` - Get suspended vendors
- `GET /vendor-management/type/pending-approval` - Get pending approval vendors

## Data Models

### VendorManagement Entity
```typescript
{
  vendor_management_id: string;           // Primary key
  company_name: string;                   // Required
  contact_person_name?: string;
  job_title?: string;
  email?: string;
  phone?: string;
  address?: string;
  website?: string;
  description?: string;
  rating?: number;                        // 1-5 scale
  
  // Service Information
  service_category?: string;
  
  // Classification
  vendor_classification: 'primary' | 'secondary';
  vendor_type: 'qualified' | 'lead' | 'suspended' | 'pending_approval';
  status: 'lead' | 'active_compliant' | 'active_document_expired' | 'active_expiry_in_30_days' | 'suspended' | 'pending_approval';
  
  // Origin and Documents
  vendor_origin?: 'ksa' | 'outside_ksa';
  
  // KSA Documents
  cr_number?: string;
  cr_expiry_date?: Date;
  vat_number?: string;
  vat_expiry_date?: Date;
  
  // Non-KSA Documents
  trading_license_number?: string;
  trading_license_expiry_date?: Date;
  tax_registration_number?: string;
  tax_registration_expiry_date?: Date;
  
  // Bank Details
  bank_name?: string;
  bank_account_number?: string;
  bank_swift_code?: string;
  
  // Additional Documents
  company_profile?: string;
  past_projects?: string;
  other_documents?: string;
  
  // Vendor Manager
  vendor_manager_id?: string;
  vendor_manager_assigned_date?: Date;
  vendor_manager_assignment_reason?: string;
  
  // Approval Workflow
  is_approved: boolean;
  approval_date?: Date;
  approved_by?: string;
  
  // Document Validation
  documents_validated: boolean;
  documents_validated_date?: Date;
  validation_notes?: string;
  
  // Suspension
  is_suspended: boolean;
  suspended_date?: Date;
  suspension_reason?: string;
  suspended_by?: string;
  
  // Performance Tracking
  total_contracts: number;
  total_contract_value: number;
  last_contract_date?: Date;
  
  // System Fields
  created_at: Date;
  updated_at: Date;
  created_by: string;
  updated_by?: string;
}
```

## Usage Examples

### Creating a Vendor Lead
```typescript
const vendorLead = {
  company_name: "Acme Corporation",
  contact_person_name: "John Doe",
  job_title: "Sales Manager",
  email: "john@acme.com",
  phone: "+966501234567",
  service_category: "MEP",
  description: "Leading provider of MEP services",
  rating: 4,
  vendor_type: "lead",
  status: "lead"
};
```

### Converting Lead to Qualified Vendor
```typescript
const qualificationData = {
  vendor_origin: "ksa",
  cr_number: "CR-2023-001",
  cr_expiry_date: "2025-12-31",
  vat_number: "VAT-2023-001",
  vat_expiry_date: "2025-12-31",
  bank_name: "Saudi National Bank",
  bank_account_number: "1234567890",
  vendor_classification: "secondary"
};
```

### Filtering Vendors
```typescript
// Get all qualified vendors
GET /vendor-management?vendor_type=qualified&status=active_compliant

// Get vendors by manager
GET /vendor-management?vendor_manager_id=uuid-here

// Search vendors
GET /vendor-management?search=acme

// Get primary vendors
GET /vendor-management?vendor_classification=primary
```

## Business Rules

1. **Vendor Lead Creation**: No approval required, minimal information needed
2. **Qualification Process**: Requires all mandatory documents based on origin
3. **Auto-Promotion**: Vendors linked to service contracts automatically become primary
4. **Document Monitoring**: Primary vendors get automatic expiry alerts
5. **Status Transitions**: Lead → Pending Approval → Active (with proper workflow)
6. **Suspension**: Can only be reactivated by admin approval

## Integration Points

- **User Management**: Links to Users entity for vendor managers and approvers
- **Contract Management**: Auto-promotion to primary when linked to contracts
- **Ticket System**: Automatic ticket creation for document expiry alerts
- **Asset Management**: Can be linked to assets for maintenance contracts

## Security

- All endpoints require authentication via JWT
- Role-based access control for different operations
- Audit trail for all vendor status changes
- Document validation and verification processes 