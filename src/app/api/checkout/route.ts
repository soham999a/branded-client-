import { NextRequest, NextResponse } from "next/server";

// Use live URL for production
const DODO_API_URL = "https://live.dodopayments.com";

export async function POST(req: NextRequest) {
    try {
        const { plan, email, name } = await req.json();

        // Validate input
        if (!plan || !email) {
            return NextResponse.json(
                { error: "Plan and email are required" },
                { status: 400 }
            );
        }

        // Check if API key exists
        const apiKey = process.env.DODO_PAYMENTS_API_KEY;
        if (!apiKey) {
            console.error("DODO_PAYMENTS_API_KEY is not set in environment variables");
            return NextResponse.json(
                { error: "Payment system not configured. Please contact support." },
                { status: 500 }
            );
        }

        console.log("API Key exists:", apiKey ? `${apiKey.substring(0, 10)}...` : "MISSING");
        console.log("Using Dodo API URL:", DODO_API_URL);

        // Define plan details with product IDs
        const planDetails = {
            "early-access": {
                name: "Early Access",
                product_id: "pdt_0NW87JIoTpk3ePWQ9HF4A",
                quantity: 1
            },
            "standard": {
                name: "Standard",
                product_id: "pdt_0NW87SYFgOW2m09Hut301",
                quantity: 1
            }
        };

        const selectedPlan = planDetails[plan as keyof typeof planDetails];
        if (!selectedPlan) {
            return NextResponse.json(
                { error: "Invalid plan selected" },
                { status: 400 }
            );
        }

        console.log("Creating Dodo checkout for:", { plan, email, name });

        const requestBody = {
            product_cart: [{
                product_id: selectedPlan.product_id,
                quantity: selectedPlan.quantity
            }],
            customer_email: email,
            customer_name: name,
            success_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/auth?checkout=success&plan=${plan}`,
            cancel_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/checkout/${plan}?canceled=true`,
            metadata: {
                plan: plan,
                email: email,
                name: name
            }
        };

        console.log("Request URL:", `${DODO_API_URL}/checkouts`);
        console.log("Request Body:", JSON.stringify(requestBody, null, 2));
        console.log("Authorization Header:", `Bearer ${apiKey.substring(0, 15)}...`);

        // Create Dodo Payments checkout session
        const dodoResponse = await fetch(`${DODO_API_URL}/checkouts`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${apiKey}`,
            },
            body: JSON.stringify(requestBody),
        });

        const responseText = await dodoResponse.text();
        console.log("Dodo API Response Status:", dodoResponse.status);
        console.log("Dodo API Response Headers:", Object.fromEntries(dodoResponse.headers.entries()));
        console.log("Dodo API Response:", responseText);

        if (!dodoResponse.ok) {
            let errorData;
            try {
                errorData = JSON.parse(responseText);
            } catch {
                errorData = { message: responseText };
            }
            console.error("Dodo API Error:", errorData);

            // Provide more helpful error message
            let userMessage = "Failed to create checkout session";
            if (dodoResponse.status === 401) {
                userMessage = "Authentication failed. Please check your Dodo Payments API key and ensure you're using the correct mode (test/live).";
            } else if (dodoResponse.status === 404) {
                userMessage = "Product not found. Please verify the product IDs in your Dodo dashboard.";
            }

            return NextResponse.json(
                {
                    error: userMessage,
                    details: errorData,
                    status: dodoResponse.status
                },
                { status: dodoResponse.status }
            );
        }

        const checkoutSession = JSON.parse(responseText);
        console.log("Checkout session created:", checkoutSession);

        return NextResponse.json({
            checkoutUrl: checkoutSession.payment_link || checkoutSession.url || checkoutSession.checkout_url,
            sessionId: checkoutSession.id || checkoutSession.checkout_id
        });

    } catch (error: any) {
        console.error("Checkout API Error:", error);
        return NextResponse.json(
            { error: error.message || "Internal server error" },
            { status: 500 }
        );
    }
}
