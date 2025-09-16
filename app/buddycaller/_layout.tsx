// app/buddycaller/_layout.tsx
import { Stack } from "expo-router";
import { Platform } from "react-native";

export default function BuddycallerLayout() {
    const isWeb = Platform.OS === "web";

    return (
        <Stack
            screenOptions={{
                headerShown: false,
                // make scenes transparent on web so previous screen shows through
                contentStyle: isWeb ? { backgroundColor: "transparent" } : undefined,
            }}
        >
            <Stack.Screen name="home" />
            <Stack.Screen name="notification" />
            <Stack.Screen name="profile" />

            <Stack.Screen
                name="errand_form"
                options={{
                    presentation: isWeb ? "transparentModal" : "card",
                    animation: isWeb ? "fade" : "default",
                    contentStyle: { backgroundColor: "transparent" },
                }}
            />

            <Stack.Screen
                name="commission_form"
                options={{
                    presentation: isWeb ? "transparentModal" : "card",
                    animation: isWeb ? "fade" : "default",
                    contentStyle: { backgroundColor: "transparent" },
                }}
            />
        </Stack>
    );
}
