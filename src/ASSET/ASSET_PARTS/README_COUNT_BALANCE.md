# Asset Parts Count Balance Feature

## Overview

The Asset Parts API now includes a count balance calculation that provides information about the total requests, used count, and available balance for each asset part.

## Count Balance Calculation

The count balance is calculated as follows:

- **Total Requests**: Sum of all `count` values from `ASSET_PART_REQUEST` table for a specific part
- **Total Used Count**: Sum of all `used_count` values from `ASSET_PART_REQUEST` table for a specific part  
- **Count Balance**: `Total Requests - Total Used Count`

## API Response Structure

All asset part API endpoints now return additional fields:

```json
{
  "part_id": "uuid",
  "part_name": "string",
  "part_code": "string",
  // ... other existing fields
  "total_request_count": 10,
  "total_used_count": 3,
  "remaining_count": 10,
  "balance_count": 7,
  "request_accepted": false
}
```

## Request Status Management

### New Endpoint: POST /asset-parts/request-status

This endpoint allows updating the status of asset part requests:

**Request Body:**
```json
{
  "request_id": "uuid",
  "is_accepted": true,
  "notes": "Request approved and parts allocated",
  "updated_by": "employee-uuid"
}
```

**Response:**
```json
{
  "data": {
    "request_id": "uuid",
    "status": "Approved",
    "approved_by": "employee-uuid",
    "approved_at": "2024-01-01T00:00:00.000Z",
    "approval_notes": "Request approved and parts allocated",
    "part": {
      "part_id": "uuid",
      "part_code": "EF001",
      "part_name": "Engine Filter",
      "remaining_count": 5
    }
  },
  "status": true,
  "message": "Request approved successfully"
}
```

### Count Logic When Request is Accepted

When a request is accepted (`is_accepted: true`):

1. **total_request_count** is set to 0
2. **remaining_count** is set to the requested count
3. **balance_count** is set to the requested count (remaining_count - used_count = requested_count - 0)
4. **used_count** is reset to 0
5. A new record is created in `ASSET_USED_COUNT` to track the allocation
6. The request status is updated to "Approved"

## Used Count Management

### New Endpoint: POST /asset-parts/update-used-count

This endpoint allows updating the used count of asset parts based on the `ASSET_USED_COUNT` table:

**Request Body:**
```json
{
  "part_id": "uuid",
  "update_all": false,
  "recalculate_from_used_count": true
}
```

**Response:**
```json
{
  "data": {
    "updated_parts": [
      {
        "part_id": "uuid",
        "part_code": "EF001",
        "part_name": "Engine Filter",
        "old_used_count": 3,
        "new_used_count": 5,
        "updated_at": "2024-01-01T00:00:00.000Z"
      }
    ],
    "total_updated": 1,
    "errors": [],
    "summary": {
      "success_count": 1,
      "error_count": 0,
      "total_parts_processed": 1
    }
  },
  "status": true,
  "message": "Used count updated successfully for 1 parts"
}
```

### New Endpoint: POST /asset-parts/recalculate-used-count

This endpoint recalculates used count for all asset parts:

**Response:**
```json
{
  "data": {
    "updated_parts": [
      {
        "part_id": "uuid",
        "part_code": "EF001",
        "part_name": "Engine Filter",
        "old_used_count": 3,
        "new_used_count": 5,
        "difference": 2
      }
    ],
    "errors": [],
    "summary": {
      "total_parts": 10,
      "successful_updates": 10,
      "failed_updates": 0,
      "average_used_count": 3.5
    }
  },
  "status": true,
  "message": "Used count recalculated for 10 parts successfully"
}
```

### New Endpoint: POST /asset-parts/use-part

This endpoint allows using asset parts and automatically updates the remaining count:

**Request Body:**
```json
{
  "part_id": "uuid",
  "quantity": 1,
  "request_id": "uuid",
  "usage_notes": "Used for maintenance work",
  "used_by": "employee-uuid"
}
```

**Response:**
```json
{
  "data": {
    "part": {
      "part_id": "uuid",
      "part_code": "EF001",
      "part_name": "Engine Filter",
      "remaining_count": 2,
      "used_count": 1
    },
    "used_count_record": {
      "used_count_id": "uuid",
      "used_count": 1,
      "count_type": "Part",
      "last_used_date": "2024-01-01T10:00:00.000Z"
    },
    "usage_summary": {
      "part_id": "uuid",
      "quantity_used": 1,
      "previous_remaining": 3,
      "new_remaining": 2,
      "previous_used": 0,
      "new_used": 1,
      "used_by": "employee-uuid",
      "used_at": "2024-01-01T10:00:00.000Z"
    }
  },
  "status": true,
  "message": "Successfully used 1 parts. Remaining: 2"
}
```

### New Endpoint: GET /asset-parts/:id/usage-history

This endpoint retrieves the usage history for a specific asset part:

**Response:**
```json
{
  "data": [
    {
      "used_count_id": "uuid",
      "used_count": 1,
      "count_type": "Part",
      "last_used_date": "2024-01-01T10:00:00.000Z",
      "usage_notes": "Used for maintenance work",
      "status": "Active",
      "request": {
        "request_id": "uuid",
        "request_type": "Replacement",
        "status": "Approved",
        "reason": "Need replacement parts"
      }
    }
  ],
  "status": true,
  "message": "Part usage history retrieved successfully"
}
```

### Automatic Used Count Updates

When a new record is created in `ASSET_USED_COUNT`, the system automatically:

1. Finds the corresponding asset part through the request relationship
2. Calculates the total used count from all `ASSET_USED_COUNT` records for that part
3. Updates the asset part's `used_count` field
4. This ensures the asset part's used count is always synchronized with the usage tracking

### Balance Count Maintenance

The `balance_count` follows this formula:

**Formula**: `balance_count = remaining_count - used_count`

#### Example Flow:
1. **Request Approved**: `remaining_count = 10`, `used_count = 0`, `balance_count = 10`
2. **Use 3 Parts**: `remaining_count = 10`, `used_count = 3`, `balance_count = 7`
3. **Use 2 More**: `remaining_count = 10`, `used_count = 5`, `balance_count = 5`

#### Key Points:
- **remaining_count**: Total allocated parts (doesn't change when used)
- **used_count**: Total parts used so far
- **balance_count**: Available parts for use (remaining_count - used_count)
- **Real-time updates**: Balance count is updated immediately when parts are used

## Affected Endpoints

The following endpoints now include count balance and request status information:

1. **GET /asset-parts** - Get all asset parts with pagination
2. **GET /asset-parts/:id** - Get specific asset part by ID
3. **GET /asset-parts/asset/:assetId** - Get asset parts by asset ID
4. **POST /asset-parts/request-status** - Update asset part request status (NEW)
5. **POST /asset-parts/update-used-count** - Update used count for specific or all parts (NEW)
6. **POST /asset-parts/recalculate-used-count** - Recalculate used count for all parts (NEW)
7. **POST /asset-parts/use-part** - Use asset parts and update remaining count (NEW)
8. **GET /asset-parts/:id/usage-history** - Get usage history for specific part (NEW)

## Implementation Details

- The count balance is calculated dynamically for each request
- If no requests exist for a part, all balance values will be 0
- The calculation is performed using Sequelize's `sum()` function
- Error handling is included to prevent API failures if calculation errors occur
- When a request is accepted, the system automatically updates the part's remaining count and creates tracking records
- Request status updates are atomic and include proper validation
- Used count is automatically synchronized between `ASSET_USED_COUNT` and `ASSET_PARTS` tables
- Manual recalculation endpoints are available for bulk updates and data consistency

## Database Tables Used

- `ASSET_PARTS` - Main asset parts table
- `ASSET_PART_REQUEST` - Used to calculate total requests and used count
- `ASSET_USED_COUNT` - Used to track part usage and allocations

## Example Usage

```javascript
// GET /asset-parts
{
  "data": [
    {
      "part_id": "123e4567-e89b-12d3-a456-426614174000",
      "part_name": "Engine Filter",
      "part_code": "EF001",
      "total_request_count": 15,
      "total_used_count": 8,
      "remaining_count": 7,
      "request_accepted": false
    }
  ],
  "status": true,
  "message": "Asset parts retrieved successfully"
}

// POST /asset-parts/request-status
{
  "request_id": "456e7890-e89b-12d3-a456-426614174000",
  "is_accepted": true,
  "notes": "Request approved and parts allocated",
  "updated_by": "789e0123-e89b-12d3-a456-426614174000"
}
``` 