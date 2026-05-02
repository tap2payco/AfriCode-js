/**
 * API Route: GET /api/hello
 * Simple endpoint demonstrating request handling
 */

export async function GET(request) {
    const url = new URL(request.url);
    const count = parseInt(url.searchParams.get('count') || '0', 10);

    const greetings = [
        '👋 Habari!',
        '😊 Karibu sana!',
        '🌟 Asante! You clicked ' + count + ' times.',
        '🎉 Habari yako nzuri!'
    ];

    const message = greetings[count % greetings.length];

    return new Response(
        JSON.stringify({ message, count }),
        { 
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        }
    );
}
