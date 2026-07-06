import { NextRequest, NextResponse } from "next/server";

const GOOGLE_PLACES_TEXT_SEARCH_URL = "https://places.googleapis.com/v1/places:searchText";

const toPositiveIndex = (value: unknown) => Math.abs(Number(value) || 0);

export async function POST(req: NextRequest) {
    const { placeName, photoIndex = 0 } = await req.json();
    const apiKey = process.env.GOOGLE_PLACE_API_KEY;

    if (!apiKey) {
        return NextResponse.json({ error: 'Google Places API key is missing' }, { status: 500 });
    }

    const textQuery = String(placeName ?? '').trim();

    if (!textQuery) {
        return NextResponse.json({ error: 'Place name is required' }, { status: 400 });
    }

    try {
        const response = await fetch(GOOGLE_PLACES_TEXT_SEARCH_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-Goog-Api-Key": apiKey,
                "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.photos",
            },
            body: JSON.stringify({
                textQuery,
                maxResultCount: 3,
            }),
        });

        if (!response.ok) {
            const details = await response.text();
            return NextResponse.json(
                { error: "Google Places request failed", details },
                { status: response.status }
            );
        }

        const result = await response.json();
        const places = result?.places;
        if (!places || places.length === 0) {
            return NextResponse.json({ error: 'No places found' }, { status: 404 });
        }

        const selectedPlace = places.find((place: any) => Array.isArray(place?.photos) && place.photos.length > 0);
        const photos = selectedPlace?.photos ?? [];
        const selectedPhotoIndex = toPositiveIndex(photoIndex) % Math.max(photos.length, 1);
        const placeRefName = photos[selectedPhotoIndex]?.name;

        if (!placeRefName) {
            return NextResponse.json({ error: 'No photo found' }, { status: 404 });
        }

        const photoUrl = `/api/google-place-photo?name=${encodeURIComponent(placeRefName)}`;
        return NextResponse.json({
            photoUrl,
            placeId: selectedPlace?.id,
            displayName: selectedPlace?.displayName?.text,
            formattedAddress: selectedPlace?.formattedAddress,
        });
    } catch (e) {
        return NextResponse.json({ error: String(e) }, { status: 500 });
    }
}
