import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
    const apiKey = process.env.GOOGLE_PLACE_API_KEY;
    const photoName = req.nextUrl.searchParams.get("name");

    if (!apiKey) {
        return NextResponse.json({ error: "Google Places API key is missing" }, { status: 500 });
    }

    if (!photoName) {
        return NextResponse.json({ error: "Photo name is required" }, { status: 400 });
    }

    const photoUrl = `https://places.googleapis.com/v1/${photoName}/media?maxHeightPx=1000&maxWidthPx=1000&key=${apiKey}`;

    try {
        const response = await fetch(photoUrl, { redirect: "follow" });

        if (!response.ok) {
            return NextResponse.json({ error: "Unable to load place photo" }, { status: response.status });
        }

        const contentType = response.headers.get("content-type") ?? "image/jpeg";
        const bytes = await response.arrayBuffer();

        return new NextResponse(bytes, {
            headers: {
                "Content-Type": contentType,
                "Cache-Control": "public, max-age=86400, s-maxage=86400",
            },
        });
    } catch (error) {
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}
