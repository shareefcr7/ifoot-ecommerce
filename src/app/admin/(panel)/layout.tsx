import { AdminShell } from "@/admin/components/admin-shell";

// Each page's view calls requireAdmin() itself: layouts render in parallel with pages, so a layout check alone is not a security boundary.
export default AdminShell;
