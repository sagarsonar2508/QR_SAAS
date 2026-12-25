# Customer uploads

Menus, photos and logos live in a private Google Cloud Storage bucket. All the
code that touches it is in `src/lib/storage.ts`.

| | |
|---|---|
| Bucket | `gs://qrveda-uploads` |
| Folder | `uploads/<random name>.<pdf, png, jpg, webp or gif>` |
| Project, region | same project as `web-server1`, `asia-south1` |
| Public access | blocked. Files are only reachable through `/files/<name>` |
| Deleted files | recoverable for 30 days (soft delete) |
| Setting | `UPLOADS_BUCKET=qrveda-uploads` in the server's `.env` |

Without `UPLOADS_BUCKET` (on a laptop), files go to the `uploads/` folder.

## How it works

1. The browser sends the file to `/api/uploads`. nginx allows 10 MB.
2. The app checks the size and the real file type, gives it a random name and
   saves it to the bucket.
3. `/files/<name>` reads it back. Cloudflare may keep a copy for a day, so most
   scans never reach the server. A new upload always gets a new name, so nobody
   sees an old menu.

## Access

There is no key. The server signs in as itself
(`541950759056-compute@developer.gserviceaccount.com`) with roles on this bucket
only: Object Creator, Object Viewer and `qrvedaFileRemover`, a custom role that
holds one permission, `storage.objects.delete`.

Deleting is only used when someone deletes their account
(`src/lib/delete-account.ts`). Anything deleted can be brought back for 30 days.
If a file can't be deleted, the account still goes and the log says
`[account] file not deleted <name>`. Remove that one by hand:

```
gcloud storage rm gs://qrveda-uploads/uploads/<name>
```

## Creating it again

```
B=gs://qrveda-uploads
SA=serviceAccount:541950759056-compute@developer.gserviceaccount.com
gcloud storage buckets create $B --location=asia-south1 \
  --uniform-bucket-level-access --public-access-prevention --soft-delete-duration=30d
gcloud storage buckets add-iam-policy-binding $B --member=$SA --role=roles/storage.objectCreator
gcloud storage buckets add-iam-policy-binding $B --member=$SA --role=roles/storage.objectViewer
gcloud iam roles create qrvedaFileRemover --project=<project> \
  --title="QRVeda file remover" --permissions=storage.objects.delete
gcloud storage buckets add-iam-policy-binding $B --member=$SA \
  --role=projects/<project>/roles/qrvedaFileRemover
```
