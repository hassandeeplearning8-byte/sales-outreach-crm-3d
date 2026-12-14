import { NextResponse } from "next/server";
import { loadCrmSnapshot } from "@/lib/crmDataLoader";
import { EXCEL_FILE_NAME, syncWorkbookToDisk } from "@/lib/excelStore";

export async function GET() {
  try {
    const snapshot = await loadCrmSnapshot();
    const { buffer } = syncWorkbookToDisk(
      snapshot.leads,
      snapshot.outreachLogs,
      snapshot.meetings
    );

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${EXCEL_FILE_NAME}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST() {
  try {
    const snapshot = await loadCrmSnapshot();
    const result = syncWorkbookToDisk(
      snapshot.leads,
      snapshot.outreachLogs,
      snapshot.meetings
    );

    return NextResponse.json({
      success: true,
      fileName: result.fileName,
      relativePath: result.relativePath,
      counts: {
        leads: result.leadsCount,
        outreach: result.outreachCount,
        meetings: result.meetingsCount,
      },
      message: `Saved ${result.leadsCount} leads, ${result.outreachCount} outreach logs, and ${result.meetingsCount} meetings to ${result.relativePath}`,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
