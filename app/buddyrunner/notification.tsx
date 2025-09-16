import { Ionicons } from "@expo/vector-icons";
import { Stack, usePathname, useRouter } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    Image,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    useWindowDimensions,
    View,
} from "react-native";
import { supabase } from "../../lib/supabase";

/* ================= COLORS ================= */
const colors = {
    maroon: "#8B0000",
    light: "#FAF6F5",
    border: "#E5C8C5",
    text: "#531010",
    pillText: "#FFFFFF",
    pillTextActive: "#1e293b",
    faint: "#F7F1F0",
};

/* ================= DATA ================= */
type Notif = {
    id: string;
    title: string;
    body: string;
    avatar: string;
};

const NOTIFS: Notif[] = [
    { id: "1", title: "Commission Cancelled", body: "Yu Jimin canceled the commission.", avatar: "https://i.pravatar.cc/100?img=5" },
    { id: "2", title: "Rating Complete", body: "Enjoyed the service? Please rate your buddycaller", avatar: "https://i.pravatar.cc/100?img=13" },
    { id: "3", title: "Commission Canceled", body: "Yu Jimin canceled the commission.", avatar: "https://i.pravatar.cc/100?img=32" },
];

/* ===================== LOGOUT MODALS (WEB-STYLED) ===================== */
function ConfirmModal({
    visible,
    title,
    message,
    onCancel,
    onConfirm,
}: {
    visible: boolean;
    title: string;
    message: string;
    onCancel: () => void;
    onConfirm: () => void;
}) {
    if (!visible) return null;
    return (
        <View style={confirm.backdrop} pointerEvents="auto">
            <View style={confirm.card}>
                <Text style={confirm.title}>{title}</Text>
                <Text style={confirm.msg}>{message}</Text>
                <View style={confirm.actions}>
                    <TouchableOpacity onPress={onCancel} style={confirm.btnGhost} activeOpacity={0.9}>
                        <Text style={confirm.btnGhostText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={onConfirm} style={confirm.btnSolid} activeOpacity={0.9}>
                        <Text style={confirm.btnSolidText}>Log out</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const confirm = StyleSheet.create({
    backdrop: {
        position: "absolute", top: 0, right: 0, bottom: 0, left: 0,
        backgroundColor: "rgba(0,0,0,0.38)", alignItems: "center", justifyContent: "center", zIndex: 9999,
    },
    card: {
        width: 360, maxWidth: "90%", backgroundColor: "#fff",
        borderRadius: 14, padding: 18, borderWidth: 1, borderColor: colors.border,
        ...(Platform.OS === 'web' ? { boxShadow: '0px 4px 12px rgba(0,0,0,0.06)' } : {}),
        elevation: 6,
    },
    title: { color: colors.text, fontSize: 16, fontWeight: "900", marginBottom: 6 },
    msg: { color: colors.text, fontSize: 13, opacity: 0.9, marginBottom: 14 },
    actions: { flexDirection: "row", justifyContent: "flex-end", gap: 10 },
    btnGhost: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, backgroundColor: "#EEE" },
    btnGhostText: { color: colors.text, fontWeight: "700" },
    btnSolid: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, backgroundColor: colors.maroon },
    btnSolidText: { color: "#fff", fontWeight: "700" },
});

function SuccessModal({
    visible,
    title = "Logged out",
    message = "You have logged out.",
    onClose,
}: {
    visible: boolean;
    title?: string;
    message?: string;
    onClose: () => void;
}) {
    if (!visible) return null;
    return (
        <View style={success.backdrop} pointerEvents="auto">
            <View style={success.card}>
                <View style={success.iconWrap}>
                    <Ionicons name="checkmark-circle" size={44} color={colors.maroon} />
                </View>
                <Text style={success.title}>{title}</Text>
                <Text style={success.msg}>{message}</Text>
                <TouchableOpacity onPress={onClose} style={success.okBtn} activeOpacity={0.9}>
                    <Text style={success.okText}>OK</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const success = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.38)",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
    },
    card: {
        width: 400,                // a bit wider (optional; remove if you prefer 360)
        maxWidth: "100%",
        backgroundColor: "#fff",
        borderRadius: 14,
        padding: 18,
        alignItems: "center",      // ⬅️ center icon & texts horizontally
    },
    iconWrap: {
        width: 64,
        height: 64,
        borderRadius: 999,
        backgroundColor: colors.faint,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 10,
    },
    title: {
        color: colors.text,
        fontSize: 16,
        fontWeight: "900",
        marginBottom: 4,
        textAlign: "center",       // ⬅️ center the "Logged out"
    },
    msg: {
        color: colors.text,
        fontSize: 13,
        opacity: 0.9,
        marginBottom: 14,
        textAlign: "center",       // keep centered
    },
    okBtn: {
        backgroundColor: colors.maroon,
        paddingVertical: 14,
        borderRadius: 12,
        width: "70%",             // ⬅️ make the button BIG (full width of card)
        alignItems: "center",
        justifyContent: "center",
    },
    okText: { color: "#fff", fontWeight: "700" },
});

/* ========= REUSE THE SAME AUTH PROFILE HOOK AS buddyrunner/home ========= */
type ProfileRow = {
    id: string;
    role: "buddyrunner" | "buddycaller" | string | null;
    first_name: string | null;
    last_name: string | null;
};

function titleCase(s?: string | null) {
    if (!s) return "";
    return s
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => (w[0] ? w[0].toUpperCase() + w.slice(1) : w))
        .join(" ");
}

function useAuthProfile() {
    const [loading, setLoading] = React.useState(true);
    const [firstName, setFirstName] = React.useState<string>("");
    const [fullName, setFullName] = React.useState<string>("");
    const [roleLabel, setRoleLabel] = React.useState<string>("");

    async function fetchProfile() {
        try {
            const { data: userRes } = await supabase.auth.getUser();
            const user = userRes?.user;
            if (!user) {
                setLoading(false);
                return;
            }

            const { data: row, error } = await supabase
                .from("users")
                .select("id, role, first_name, last_name")
                .eq("id", user.id)
                .single<ProfileRow>();
            if (error) throw error;

            const f = titleCase(row?.first_name || "");
            const l = titleCase(row?.last_name || "");
            const finalFull =
                (f && l ? `${f} ${l}` : "").trim() ||
                titleCase(
                    (user.user_metadata?.full_name as string) ||
                    (user.user_metadata?.name as string) ||
                    ""
                ) ||
                titleCase((user.email?.split("@")[0] || "").replace(/[._-]+/g, " ")) ||
                "User";

            setFirstName(f || finalFull.split(" ")[0] || "User");
            setFullName(finalFull);

            const roleRaw = (row?.role || "").toString().toLowerCase();
            setRoleLabel(
                roleRaw === "buddyrunner"
                    ? "BuddyRunner"
                    : roleRaw === "buddycaller"
                        ? "BuddyCaller"
                        : ""
            );
        } catch {
            setFirstName("User");
            setFullName("User");
            setRoleLabel("");
        } finally {
            setLoading(false);
        }
    }

    React.useEffect(() => {
        fetchProfile();
        const { data: sub } = supabase.auth.onAuthStateChange(() => fetchProfile());
        return () => sub?.subscription?.unsubscribe?.();
    }, []);

    return { loading, firstName, fullName, roleLabel };
}

/* ================= MAIN ================= */
export default function NotificationScreen() {
    const { width } = useWindowDimensions();
    const isWeb = Platform.OS === "web" || width >= 900;
    return isWeb ? <NotificationWebInstant /> : <NotificationMobile />;
}

/* ============================== MOBILE ============================== */
function NotificationMobile() {
    const router = useRouter();
    const pathname = usePathname();
    const isWeb = Platform.OS === "web";

    const onView = (n: Notif) =>
        Alert.alert("Notification", `${n.title}\n\n${n.body}`);

    const goHome = () => router.replace("/buddyrunner/home");
    const goNotifications = () => {
        if (pathname !== "/buddyrunner/notification")
            router.replace("/buddyrunner/notification");
    };
    const goProfile = () => router.replace("/buddyrunner/profile");

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
            {!isWeb && <Stack.Screen options={{ animation: "none" }} />}

            {/* Header */}
            <View style={m.header}>
                <Image
                    source={require("../../assets/images/logo.png")}
                    style={{
                        width: 22,
                        height: 22,
                        resizeMode: "contain",
                        marginRight: 8,
                    }}
                />
                <Text style={m.headerTitle}>Notifications</Text>
            </View>

            {/* List */}
            <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
                <View style={m.topDivider} />
                {NOTIFS.map((n) => (
                    <View key={n.id}>
                        <View style={m.row}>
                            <Image source={{ uri: n.avatar }} style={m.avatar} />
                            <View style={{ flex: 1 }}>
                                <View style={m.rowHeader}>
                                    <Text style={m.title}>{n.title}</Text>
                                    <TouchableOpacity onPress={() => onView(n)} activeOpacity={0.8}>
                                        <Text style={m.viewLink}>View &gt;</Text>
                                    </TouchableOpacity>
                                </View>
                                <Text style={m.body}>{n.body}</Text>
                            </View>
                        </View>
                        <View style={m.divider} />
                    </View>
                ))}
            </ScrollView>

            {/* Bottom bar */}
            <MobileBottomBar
                onHome={goHome}
                onNotifications={goNotifications}
                onProfile={goProfile}
            />
        </SafeAreaView>
    );
}

/* ---- Mobile bottom nav ---- */
function MobileBottomBar({
    onHome,
    onNotifications,
    onProfile,
}: {
    onHome: () => void;
    onNotifications: () => void;
    onProfile: () => void;
}) {
    return (
        <View style={m.bottomBar}>
            <TouchableOpacity style={m.bottomItem} onPress={onHome} activeOpacity={0.9}>
                <Ionicons name="home" size={22} color="#fff" />
                <Text style={m.bottomText}>Home</Text>
            </TouchableOpacity>
            <TouchableOpacity
                style={m.bottomItem}
                onPress={onNotifications}
                activeOpacity={0.9}
            >
                <Ionicons name="notifications" size={22} color="#fff" />
                <Text style={m.bottomText}>Notifications</Text>
            </TouchableOpacity>
            <TouchableOpacity style={m.bottomItem} onPress={onProfile} activeOpacity={0.9}>
                <Ionicons name="person" size={22} color="#fff" />
                <Text style={m.bottomText}>Profile</Text>
            </TouchableOpacity>
        </View>
    );
}

/* --------- MOBILE styles --------- */
const m = StyleSheet.create({
    header: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 8, flexDirection: "row", alignItems: "center" },
    headerTitle: { fontWeight: "900", color: colors.text, fontSize: 18 },
    topDivider: { height: 1, backgroundColor: colors.maroon, opacity: 0.35 },

    row: { flexDirection: "row", alignItems: "flex-start", paddingHorizontal: 12, paddingVertical: 12, gap: 10 },
    avatar: { width: 34, height: 34, borderRadius: 999, borderWidth: 1, borderColor: colors.border },
    rowHeader: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 2 },
    title: { fontWeight: "800", color: colors.maroon, fontSize: 12.5 },
    viewLink: { color: colors.maroon, fontWeight: "700", fontSize: 11, marginTop: 2 },
    body: { color: colors.text, fontSize: 12, opacity: 0.95 },
    divider: { height: 1, backgroundColor: colors.maroon, opacity: 0.35 },

    bottomBar: {
        position: "absolute", left: 0, right: 0, bottom: 0, height: 91, backgroundColor: colors.maroon,
        flexDirection: "row", alignItems: "center", justifyContent: "space-around",
        paddingHorizontal: 16, paddingBottom: 30, paddingTop: 10,
    },
    bottomItem: { alignItems: "center", justifyContent: "center" },
    bottomText: { color: "#fff", fontSize: 12, marginTop: 4 },
});

/* ============================== WEB (ROUTE-BASED SIDEBAR) ============================== */
function NotificationWebInstant() {
    const router = useRouter();
    const [open, setOpen] = useState(true);
    const [section, setSection] = useState<"home" | "notifications" | "profile">("notifications");

    // NEW: logout modal state
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [successOpen, setSuccessOpen] = useState(false);

    // >>> READ LOGGED USER (same as buddyrunner/home)
    const { fullName, roleLabel } = useAuthProfile();

    // 👉 When open: left gutter; when closed: centered
    const contentStyle = open
        ? [web.container, web.contentGutterLeft]
        : [web.container, web.contentCentered];

    // NEW: logout actions (updated to match buddyrunner/home)
    const requestLogout = () => setConfirmOpen(true);
    const performLogout = async () => {
        setConfirmOpen(false);
        try {
            if (Platform.OS === "web") {
                await supabase.auth.signOut({ scope: "local" });
            } else {
                await supabase.auth.signOut();
            }
        } catch { }
        setSuccessOpen(true); // show success and wait for OK before navigating
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
            {/* Logout Modals */}
            <ConfirmModal
                visible={confirmOpen}
                title="Log Out?"
                message="Are you sure want to log out?"
                onCancel={() => setConfirmOpen(false)}
                onConfirm={performLogout}
            />
            <SuccessModal
                visible={successOpen}
                onClose={() => {
                    setSuccessOpen(false);
                    router.replace("/login");
                }}
            />

            <View style={{ flex: 1, flexDirection: "row" }}>
                <SidebarInstant
                    open={open}
                    onToggle={() => setOpen((v) => !v)}
                    activeKey={section}
                    onSelect={setSection}
                    onLogout={requestLogout}
                    // >>> pass real user values to the sidebar
                    userName={fullName}
                    userRole={roleLabel || "BuddyRunner"}
                />

                <View style={web.mainArea}>
                    <ScrollView contentContainerStyle={{ paddingVertical: 24 }}>
                        <View style={contentStyle}>
                            <Text style={web.pageTitle}>Notifications</Text>
                            <View style={{ gap: 18, marginTop: 8 }}>
                                {[0, 1, 2, 3, 4].map((i) => (
                                    <View key={i} style={web.notifBox} />
                                ))}
                            </View>
                        </View>
                    </ScrollView>
                </View>
            </View>
        </SafeAreaView>
    );
}

function SidebarInstant({
    open,
    onToggle,
    activeKey,
    onSelect,
    onLogout,
    userName,
    userRole,
}: {
    open: boolean;
    onToggle: () => void;
    activeKey: "home" | "notifications" | "profile";
    onSelect: (k: "home" | "notifications" | "profile") => void;
    onLogout: () => void;
    userName: string;
    userRole: string;
}) {
    const router = useRouter();

    return (
        <View style={[web.sidebar, { width: open ? 260 : 74 }]}>
            {/* Top brand + hamburger */}
            <View style={{ paddingHorizontal: open ? 12 : 6, paddingVertical: 12 }}>
                <View
                    style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: open ? 10 : 0,
                        justifyContent: open ? "flex-start" : "center",
                    }}
                >
                    <TouchableOpacity onPress={onToggle} style={[web.sideMenuBtn, !open && { marginRight: 0 }]}>
                        <Ionicons name="menu-outline" size={20} color={colors.text} />
                    </TouchableOpacity>

                    {open && (
                        <>
                            <Image
                                source={require("../../assets/images/logo.png")}
                                style={{ width: 22, height: 22, resizeMode: "contain" }}
                            />
                            <Text style={web.brand}>GoBuddy</Text>
                        </>
                    )}
                </View>
            </View>

            {/* Nav + Footer */}
            <View style={{ flex: 1, justifyContent: "space-between" }}>
                <View style={{ paddingTop: 8 }}>
                    <SideItem
                        label="Home"
                        icon="home-outline"
                        open={open}
                        active={activeKey === "home"}
                        onPress={() => router.push("/buddyrunner/home")}
                    />
                    <Separator />
                    <SideItem
                        label="Notifications"
                        icon="notifications-outline"
                        open={open}
                        active={activeKey === "notifications"}
                        onPress={() => router.push("/buddyrunner/notification")}
                    />
                    <Separator />
                    <SideItem
                        label="Profile"
                        icon="person-outline"
                        open={open}
                        active={activeKey === "profile"}
                        onPress={() => router.push("/buddyrunner/profile")}
                    />
                    <Separator />
                </View>

                <View style={web.sidebarFooter}>
                    <View style={web.userCard}>
                        <View style={web.userAvatar}>
                            <Ionicons name="person" size={18} color={colors.maroon} />
                        </View>
                        {open && (
                            <View style={{ flex: 1 }}>
                                {/* >>> live values from Supabase */}
                                <Text style={web.userName}>{userName || "User"}</Text>
                                {!!userRole && <Text style={web.userRole}>{userRole}</Text>}
                            </View>
                        )}
                    </View>

                    <TouchableOpacity onPress={onLogout} activeOpacity={0.9} style={web.logoutBtn}>
                        <Ionicons name="log-out-outline" size={18} color={colors.maroon} />
                        {open && <Text style={web.logoutText}>Logout</Text>}
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

function Separator() {
    return <View style={{ height: 1, backgroundColor: colors.border }} />;
}

function SideItem({
    label,
    icon,
    open,
    active,
    onPress,
}: {
    label: string;
    icon: any;
    open: boolean;
    active?: boolean;
    onPress?: () => void;
}) {
    return (
        <TouchableOpacity
            activeOpacity={0.9}
            onPress={onPress}
            style={[web.sideItem, active && web.sideItemActive, !open && web.sideItemCollapsed]}
        >
            <Ionicons name={icon} size={18} color={active ? "#fff" : colors.text} />
            {open && (
                <Text style={[web.sideItemText, active && { color: "#fff", fontWeight: "700" }]}>{label}</Text>
            )}
        </TouchableOpacity>
    );
}

/* ======================= STYLES (WEB) ======================= */
const web = StyleSheet.create({
    sidebar: { borderRightColor: "#EDE9E8", borderRightWidth: 1, backgroundColor: "#fff" },
    brand: { color: colors.text, fontWeight: "800", fontSize: 16 },

    sideMenuBtn: {
        height: 30, width: 30, borderRadius: 8, alignItems: "center", justifyContent: "center",
        backgroundColor: colors.faint, marginRight: 8,
    },

    sideItem: {
        width: "100%", alignSelf: "stretch", flexDirection: "row", alignItems: "center", gap: 10,
        paddingVertical: 16, paddingHorizontal: 18,
    },
    sideItemActive: { backgroundColor: colors.maroon, borderRadius: 0 },
    sideItemCollapsed: { justifyContent: "center", paddingHorizontal: 0, gap: 0, height: 56 },
    sideItemText: { color: colors.text, fontSize: 14, fontWeight: "600" },

    mainArea: { flex: 1, backgroundColor: "#fff" },
    container: { width: "100%" },

    // when sidebar is OPEN: left-biased with gutter
    contentGutterLeft: {
        maxWidth: 980,
        alignSelf: "flex-start",
        paddingLeft: 45,
        paddingRight: 20,
    },
    // when sidebar is CLOSED: center the whole block
    contentCentered: {
        maxWidth: 980,
        alignSelf: "center",
        paddingHorizontal: 16,
    },

    pageTitle: { color: colors.text, fontWeight: "900", fontSize: 20, marginBottom: 12 },

    notifBox: {
        width: "100%",
        height: 78,
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
    },

    sidebarFooter: { padding: 12, gap: 10 },
    userCard: {
        backgroundColor: colors.faint, borderRadius: 10, padding: 10,
        flexDirection: "row", alignItems: "center", gap: 10,
    },
    userAvatar: {
        width: 34, height: 34, borderRadius: 999, backgroundColor: "#fff",
        alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.border,
    },
    userName: { color: colors.text, fontSize: 12, fontWeight: "800" },
    userRole: { color: colors.text, fontSize: 10, opacity: 0.7 },

    logoutBtn: {
        borderWidth: 1, borderColor: colors.maroon, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 16,
        flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, backgroundColor: "#fff",
    },
    logoutText: { color: colors.maroon, fontWeight: "700" },
});
