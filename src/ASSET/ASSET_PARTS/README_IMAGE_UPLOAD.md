# Asset Parts Image Upload Functionality

This document describes the image upload functionality that has been added to the Asset Parts API.

## Features Added

### 1. Database Schema Changes
- Added `image_url` column to the `ASSET_PARTS` table
- Column type: `TEXT`
- Nullable: `true`

### 2. New API Endpoints

#### Upload Image for Asset Part
```
POST /asset-parts/:id/upload-image
```

**Description**: Upload an image for a specific asset part

**Parameters**:
- `id` (path): Asset part ID (UUID)

**Request Body**:
- `file` (multipart/form-data): Image file (JPEG, PNG, WebP supported, max 30MB)

**Response**:
```json
{
  "statusCode": 201,
  "status": true,
  "message": "Image uploaded successfully",
  "data": {
    "image_url": "https://s3.amazonaws.com/bucket-name/ags/1234567890-image.jpg"
  }
}
```

#### Remove Image from Asset Part
```
POST /asset-parts/:id/remove-image
```

**Description**: Remove the image from a specific asset part

**Parameters**:
- `id` (path): Asset part ID (UUID)

**Response**:
```json
{
  "statusCode": 200,
  "status": true,
  "message": "Image removed successfully",
  "data": null
}
```

### 3. Updated DTOs

#### CreateAssetPartDto
- Added optional `image_url` field

#### UpdateAssetPartDto
- Added optional `image_url` field

### 4. File Validation
- **Supported formats**: JPEG, PNG, WebP
- **Maximum file size**: 30MB
- **File validation**: Automatic validation using NestJS ParseFilePipe

### 5. Storage
- Images are uploaded to AWS S3
- Files are stored in the `ags/` directory
- File naming: `{timestamp}-{original_filename}`
- Images are automatically compressed before upload
- Public read access is enabled

## Usage Examples

### Upload an Image
```bash
curl -X POST \
  http://localhost:3000/asset-parts/123e4567-e89b-12d3-a456-426614174000/upload-image \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -F 'file=@/path/to/image.jpg'
```

### Remove an Image
```bash
curl -X POST \
  http://localhost:3000/asset-parts/123e4567-e89b-12d3-a456-426614174000/remove-image \
  -H 'Authorization: Bearer YOUR_TOKEN'
```

## Error Handling

### Common Error Responses

#### 400 Bad Request
- Invalid file type
- File size exceeds 30MB
- Missing file

#### 404 Not Found
- Asset part not found
- No image found for asset part (when removing)

#### 500 Internal Server Error
- S3 upload failure
- Database update failure

## Database Migration

If you have existing data, run the following SQL script to add the `image_url` column:

```sql
ALTER TABLE "ASSET_PARTS" 
ADD COLUMN "image_url" TEXT;
```

## Dependencies

The image upload functionality depends on:
- `UploadModule` from `src/UPLOADS/upload.module`
- AWS S3 configuration
- Image compression utilities

## Security Considerations

- File type validation prevents malicious file uploads
- File size limits prevent abuse
- Images are stored in a separate S3 bucket with public read access
- Original file names are preserved with timestamp prefix to prevent conflicts 