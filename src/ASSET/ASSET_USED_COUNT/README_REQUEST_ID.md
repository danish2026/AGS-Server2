# Asset Used Count - Request ID Integration

## Overview

The Asset Used Count entity now focuses on tracking usage through the `request_id` field to link usage records with specific Asset Part Requests. The `asset_id` and `part_id` fields have been removed to simplify the model and rely on the request relationship for asset/part information.

## Updated Entity Structure

### Removed Fields
- `asset_id` - Removed (asset info available through request relationship)
- `part_id` - Removed (part info available through request relationship)

### Current Fields
- `used_count_id` - Primary key
- `request_id` - Foreign key to Asset Part Request (optional)
- `used_count` - Number of times used
- `count_type` - "Asset" or "Part"
- `last_used_date` - Date of last usage
- `usage_notes` - Additional notes
- `status` - "Active", "Inactive", or "Depleted"

## API Response Structure

The Asset Used Count API now returns:

```json
{
  "used_count_id": "uuid",
  "request_id": "123e4567-e89b-12d3-a456-426614174002",
  "used_count": 5,
  "count_type": "Asset",
  "last_used_date": "2024-02-08T10:30:00.000Z",
  "usage_notes": "Asset used for maintenance work",
  "status": "Active",
  "request": {
    "request_id": "123e4567-e89b-12d3-a456-426614174002",
    "request_type": "Replacement",
    "status": "Approved",
    "reason": "Regular maintenance replacement"
  }
}
```

## Create Asset Used Count DTO

The create DTO now has a simplified structure:

```typescript
export class CreateAssetUsedCountDto {
  request_id?: string;  // Optional - link to specific request
  used_count: number;
  count_type: string;
  last_used_date: string;
  usage_notes?: string;
  status?: string;
}
```

## Use Cases

### 1. Request-Specific Usage Tracking
When creating usage records for specific requests:
```json
{
  "request_id": "request-uuid",
  "used_count": 3,
  "count_type": "Part",
  "last_used_date": "2024-02-08T10:30:00.000Z",
  "usage_notes": "Used for emergency repair"
}
```

### 2. General Usage Tracking
When tracking general usage without a specific request:
```json
{
  "used_count": 1,
  "count_type": "Asset",
  "last_used_date": "2024-02-08T10:30:00.000Z",
  "usage_notes": "Regular operation"
}
```

## Benefits of Simplified Model

1. **Reduced Redundancy**: Asset and part information is available through the request relationship
2. **Data Consistency**: Asset/part info comes from the authoritative source (request)
3. **Simplified API**: Fewer fields to manage and validate
4. **Better Relationships**: Clear link between usage and the request that initiated it
5. **Easier Maintenance**: Less data duplication and potential inconsistencies

## Database Migration Required

To remove the old columns:

```sql
-- Remove the old columns
ALTER TABLE "ASSET_USED_COUNT" 
DROP COLUMN "asset_id";

ALTER TABLE "ASSET_USED_COUNT" 
DROP COLUMN "part_id";
```

## API Endpoints

- **POST /asset-used-count** - Create new usage record
- **GET /asset-used-count/:id** - Get usage record with request details

## Validation

- `request_id` is optional
- If provided, must be a valid UUID
- If provided, should reference an existing Asset Part Request
- Asset and part information is retrieved through the request relationship 