# Asset History Module

This module provides comprehensive tracking and management of asset history, including changes to assets, parts, and related tickets with detailed status information.

## Features

- **Asset History Tracking**: Track all changes made to assets and their parts
- **Comprehensive History API**: Get complete asset history including tickets, parts, and asset modifications
- **Enhanced Status Information**: Detailed status tracking for tickets and parts with overdue detection
- **Status-Based Filtering**: Filter by ticket status, ticket type, and part status
- **Flexible Querying**: Filter history by date ranges, action types, and change types
- **Pagination Support**: Efficient pagination for large datasets
- **Detailed Reporting**: Summary statistics and detailed change logs with status breakdowns

## API Endpoints

### 1. Create Asset History
```
POST /asset-history
```
Creates a new asset history entry.

### 2. Get All Asset Histories
```
GET /asset-history
```
Retrieves all asset histories with pagination and filtering options.

### 3. Get Comprehensive Asset History ⭐ ENHANCED
```
GET /asset-history/comprehensive?asset_id={uuid}&include_tickets=true&include_parts=true&include_asset_history=true&date_from=2024-01-01&date_to=2024-12-31&ticket_status=open&ticket_type=Maintenance&part_status=Active
```
**This is the main API for getting overall asset history including tickets and parts changes with enhanced status information.**

#### Query Parameters:
- `asset_id` (required): UUID of the asset
- `include_tickets` (optional, default: true): Include ticket history
- `include_parts` (optional, default: true): Include parts information
- `include_asset_history` (optional, default: true): Include asset change history
- `date_from` (optional): Filter from specific date (YYYY-MM-DD)
- `date_to` (optional): Filter to specific date (YYYY-MM-DD)
- `ticket_status` (optional): Filter tickets by status ("open", "in-progress", "resolved", "closed", "Reopened")
- `ticket_type` (optional): Filter tickets by type ("Maintenance", "Electrical", "Safety", "Damage", "Others")
- `part_status` (optional): Filter parts by status ("Active", "Faulty", "Replaced", "Retired")
- `take` (optional, default: 50): Number of records to return
- `skip` (optional, default: 0): Number of records to skip
- `order` (optional, default: "DESC"): Sort order ("ASC" or "DESC")
- `page` (optional, default: 1): Page number

#### Enhanced Response Structure:
```json
{
  "success": true,
  "message": "Comprehensive asset history retrieved successfully",
  "data": {
    "asset": {
      "asset_id": "uuid",
      "asset_code": "ASSET001",
      "name": "Asset Name",
      "status": "Active"
    },
    "history": [
      {
        "id": "uuid",
        "action_type": "UPDATE",
        "change_type": "asset",
        "field_name": "status",
        "old_value": "Active",
        "new_value": "Under Maintenance",
        "comments": "Maintenance scheduled",
        "created_at": "2024-01-15T10:30:00Z",
        "user": {
          "employee_id": "uuid",
          "first_name": "John",
          "last_name": "Doe"
        },
        "part": null
      }
    ],
    "tickets": [
      {
        "ticket_id": "uuid",
        "ticket_number": "TKT001",
        "title": "Maintenance Request",
        "description": "Asset requires maintenance",
        "status": "open",
        "ticket_type": "Maintenance",
        "source": "System",
        "reported_on": "2024-01-15T10:30:00Z",
        "due_date": "2024-01-20T10:30:00Z",
        "resolved_on": null,
        "closed_date": null,
        "resolution_notes": null,
        "estimated_hours": 4.0,
        "actual_hours": null,
        "escalation_level": 0,
        "created_at": "2024-01-15T10:30:00Z",
        "category": {
          "category_id": "uuid",
          "category_name": "Maintenance"
        },
        "priority": {
          "priority_id": "uuid",
          "priority_name": "Medium"
        },
        "reporter": {
          "employee_id": "uuid",
          "first_name": "John",
          "last_name": "Doe"
        },
        "assignee": {
          "employee_id": "uuid",
          "first_name": "Jane",
          "last_name": "Smith"
        },
        "area": {
          "area_id": "uuid",
          "area_name": "Building A"
        },
        "status_info": {
          "status": "open",
          "is_open": true,
          "is_in_progress": false,
          "is_resolved": false,
          "is_closed": false,
          "is_reopened": false,
          "is_overdue": false,
          "days_since_created": 5,
          "days_since_reported": 3
        }
      }
    ],
    "parts": [
      {
        "part_id": "uuid",
        "part_code": "PART001",
        "part_name": "Motor",
        "part_type": "Electrical",
        "serial_number": "SN123456",
        "model_number": "MOTOR-001",
        "manufacturer": "ABC Corp",
        "status": "Active",
        "condition": "Good",
        "warranty": "2 years",
        "install_date": "2024-01-01T00:00:00Z",
        "warranty_expiry": "2026-01-01T00:00:00Z",
        "purchase_date": "2023-12-01T00:00:00Z",
        "start_operation_date": "2024-01-01T00:00:00Z",
        "current_value": 5000.00,
        "count": 1,
        "used_count": 0,
        "remaining_count": 1,
        "notes": "Primary motor component",
        "created_at": "2024-01-01T00:00:00Z",
        "updated_at": "2024-01-01T00:00:00Z",
        "status_info": {
          "status": "Active",
          "is_active": true,
          "is_faulty": false,
          "is_replaced": false,
          "is_retired": false,
          "is_warranty_expired": false,
          "days_since_install": 15,
          "usage_percentage": 0
        }
      }
    ],
    "summary": {
      "total_history_entries": 5,
      "total_tickets": 3,
      "total_parts": 2,
      "maintenance_tickets": 2,
      "active_parts": 1,
      "ticket_status_breakdown": {
        "open": 1,
        "in-progress": 1,
        "resolved": 0,
        "closed": 1,
        "Reopened": 0
      },
      "ticket_type_breakdown": {
        "Maintenance": 2,
        "Electrical": 0,
        "Safety": 0,
        "Damage": 1,
        "Others": 0
      },
      "part_status_breakdown": {
        "Active": 1,
        "Faulty": 0,
        "Replaced": 1,
        "Retired": 0
      }
    }
  }
}
```

### 4. Get Asset History by ID
```
GET /asset-history/:id
```
Retrieves a specific asset history entry by ID.

### 5. Get Asset History for Specific Asset
```
GET /asset-history/asset/:assetId
```
Retrieves all history entries for a specific asset.

### 6. Get Asset History for Specific Part
```
GET /asset-history/part/:partId
```
Retrieves all history entries for a specific part.

### 7. Update Asset History
```
PUT /asset-history/:id
```
Updates an existing asset history entry.

### 8. Delete Asset History
```
DELETE /asset-history/:id
```
Deletes an asset history entry.

## Usage Examples

### Get Complete Asset History
```bash
curl -X GET "http://localhost:3000/asset-history/comprehensive?asset_id=123e4567-e89b-12d3-a456-426614174000" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Asset History with Date Filter
```bash
curl -X GET "http://localhost:3000/asset-history/comprehensive?asset_id=123e4567-e89b-12d3-a456-426614174000&date_from=2024-01-01&date_to=2024-12-31" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Only Open Tickets for an Asset
```bash
curl -X GET "http://localhost:3000/asset-history/comprehensive?asset_id=123e4567-e89b-12d3-a456-426614174000&include_tickets=true&include_parts=false&include_asset_history=false&ticket_status=open" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Only Maintenance Tickets
```bash
curl -X GET "http://localhost:3000/asset-history/comprehensive?asset_id=123e4567-e89b-12d3-a456-426614174000&ticket_type=Maintenance" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Only Active Parts
```bash
curl -X GET "http://localhost:3000/asset-history/comprehensive?asset_id=123e4567-e89b-12d3-a456-426614174000&include_tickets=false&include_parts=true&include_asset_history=false&part_status=Active" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Enhanced Status Information

### Ticket Status Information
Each ticket now includes detailed status information:
- **Status flags**: `is_open`, `is_in_progress`, `is_resolved`, `is_closed`, `is_reopened`
- **Overdue detection**: `is_overdue` - automatically detects if ticket is past due date
- **Time tracking**: `days_since_created`, `days_since_reported`

### Part Status Information
Each part now includes detailed status information:
- **Status flags**: `is_active`, `is_faulty`, `is_replaced`, `is_retired`
- **Warranty tracking**: `is_warranty_expired` - automatically detects if warranty has expired
- **Usage tracking**: `usage_percentage` - shows percentage of parts used
- **Time tracking**: `days_since_install` - days since installation

### Summary Statistics
The API now provides comprehensive breakdowns:
- **Ticket status breakdown**: Count of tickets by status (open, in-progress, resolved, closed, reopened)
- **Ticket type breakdown**: Count of tickets by type (Maintenance, Electrical, Safety, Damage, Others)
- **Part status breakdown**: Count of parts by status (Active, Faulty, Replaced, Retired)

## Data Models

### AssetHistory Entity
- `id`: Unique identifier
- `asset_id`: Reference to the asset
- `part_id`: Reference to the part (optional)
- `user_id`: Reference to the user who made the change
- `action_type`: Type of action (CREATE, UPDATE, DELETE, etc.)
- `old_value`: Previous value
- `new_value`: New value
- `field_name`: Name of the field that changed
- `comments`: Additional comments
- `change_type`: Type of change ("asset" or "part")
- `created_at`: Timestamp of the change

## Helper Methods

The service provides helper methods for logging changes:

### Log Asset Changes
```typescript
await assetHistoryService.logAssetChange(
  assetId,
  userId,
  actionType,
  fieldName,
  oldValue,
  newValue,
  comments
);
```

### Log Part Changes
```typescript
await assetHistoryService.logPartChange(
  assetId,
  partId,
  userId,
  actionType,
  fieldName,
  oldValue,
  newValue,
  comments
);
```

## Summary Statistics

The comprehensive API provides enhanced summary statistics including:
- Total history entries
- Total tickets and parts
- Maintenance tickets count
- Active parts count
- **Status breakdowns** for tickets and parts
- **Type breakdowns** for tickets

This helps in quickly understanding the asset's overall status, activity level, and maintenance requirements. 