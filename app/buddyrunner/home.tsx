import { Ionicons } from "@expo/vector-icons";
import { Stack, usePathname, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
    Alert,
    Image,
    Modal,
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

/* ================ TYPES ================== */
type Errand = {
    id: string;
    title: string;
    status: "In Progress" | "Pending" | "Completed";
    requester: string;
};

type Commissioner = {
    id: string;
    name: string;
    category: "Logos" | "Posters" | "Videography" | "Photography";
    rating: number;
};

/* SAMPLE DATA */
const SAMPLE_ERRANDS: Errand[] = [
    { id: "1", title: "Food", status: "In Progress", requester: "Patricia Momo" },
    { id: "2", title: "Printing", status: "Pending", requester: "Aubrey Joy" },
    { id: "3", title: "Food", status: "Completed", requester: "Yu Jimin" },
    { id: "4", title: "Food", status: "Pending", requester: "Ricky" },
];

const SAMPLE_COMMISSIONS: Commissioner[] = [
    { id: "1", name: "Yu Jimin", category: "Photography", rating: 5.0 },
    { id: "2", name: "Trix Trix", category: "Logos", rating: 5.0 },
    { id: "3", name: "Jai Jai", category: "Videography", rating: 5.0 },
];

const CATEGORIES = ["All", "Logos", "Posters", "Videography", "Photography"] as const;

/* ===================== READ NAME FROM DB ===================== */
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
        const { data: sub } = supabase.auth.onAuthStateChange((_event) => fetchProfile());
        return () => sub?.subscription?.unsubscribe?.();
    }, []);

    return { loading, firstName, fullName, roleLabel };
}

/* ===================== MODALS USING <Modal /> (portaled) ===================== */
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
    return (
        <Modal transparent visible={visible} animationType="fade" onRequestClose={onCancel}>
            <View style={confirm.backdrop}>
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
        </Modal>
    );
}

const confirm = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.38)",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
    },
    card: {
        width: 360,
        maxWidth: "100%",
        backgroundColor: "#fff",
        borderRadius: 14,
        padding: 18,
        borderWidth: 1,
        borderColor: colors.border,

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
    return (
        <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
            <View style={success.backdrop}>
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
        </Modal>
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
/* MAIN */
export default function HomeScreen() {
    const { width } = useWindowDimensions();
    const isWeb = Platform.OS === "web" || width >= 900;
    return isWeb ? <HomeWeb /> : <HomeMobile />;
}

/* ============================== WEB LAYOUT ============================== */
function HomeWeb() {
    const router = useRouter();
    const [open, setOpen] = useState(true);
    const [activeTab, setActiveTab] = useState<"Errands" | "Commissions">("Errands");
    const [activeCategory, setActiveCategory] = useState<(typeof CATEGORIES)[number]>("All");
    const [availableMode, setAvailableMode] = useState<boolean>(true);

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [successOpen, setSuccessOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const [signedOut, setSignedOut] = useState(false);

    const { loading, firstName, fullName, roleLabel } = useAuthProfile();

    React.useEffect(() => {
        const { data: sub } = supabase.auth.onAuthStateChange((event) => {
            if (event === "SIGNED_OUT") {
                setSignedOut(true);
                setSuccessOpen(true);
            }
        });
        return () => sub?.subscription?.unsubscribe?.();
    }, []);

    const filtered = useMemo(
        () =>
            activeCategory === "All"
                ? SAMPLE_COMMISSIONS
                : SAMPLE_COMMISSIONS.filter((c) => c.category === activeCategory),
        [activeCategory]
    );

    const requestLogout = () => setConfirmOpen(true);

    const performLogout = async () => {
        if (loggingOut) return;
        setLoggingOut(true);
        setConfirmOpen(false);
        setSuccessOpen(true);

        try {
            const { error } = await supabase.auth.signOut();
            if (error) throw error;
        } catch (err) {
            console.warn("signOut error:", err);
        } finally {
            setLoggingOut(false);
        }
    };

    const goToAcceptedTasks = () => {
        Alert.alert("Accepted Tasks", "Navigate to your Accepted Tasks screen here.");
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
            <View style={{ flex: 1, flexDirection: "row" }}>
                <Sidebar
                    open={open}
                    onToggle={() => setOpen((v) => !v)}
                    onLogout={requestLogout}
                    userName={fullName}
                    userRole={roleLabel || "BuddyRunner"}
                />
                <View style={web.mainArea}>
                    <View style={web.topBar}>
                        <Text style={web.welcome}>
                            {loading ? "Loading…" : `Welcome back, ${firstName}!`}
                        </Text>
                    </View>

                    {/* ===== Tabs ===== */}
                    <View style={web.tabsWrapper}>
                        <View style={[web.tabsContainer, { maxWidth: 980 }]}>
                            <TouchableOpacity
                                style={[web.tabItem, activeTab === "Errands" && web.tabItemActive]}
                                onPress={() => setActiveTab("Errands")}
                            >
                                <Text style={[web.tabText, activeTab === "Errands" && web.tabTextActive]}>
                                    Errands
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[web.tabItem, activeTab === "Commissions" && web.tabItemActive]}
                                onPress={() => setActiveTab("Commissions")}
                            >
                                <Text style={[web.tabText, activeTab === "Commissions" && web.tabTextActive]}>
                                    Commissions
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Content */}
                    <ScrollView contentContainerStyle={{ paddingVertical: 24 }}>
                        <View style={[web.container, { maxWidth: 980 }]}>
                            {activeTab === "Errands" ? (
                                <>
                                    <StatsRow
                                        availableMode={availableMode}
                                        onToggleAvailable={() => setAvailableMode((m) => !m)}
                                        onAcceptedPress={goToAcceptedTasks}
                                    />
                                    <Text style={web.sectionTitle}>Available List of Errands</Text>
                                    <View style={{ gap: 12, marginBottom: 36 }}>
                                        {SAMPLE_ERRANDS.map((e) => (
                                            <ErrandRow key={e.id} data={e} />
                                        ))}
                                    </View>
                                </>
                            ) : (
                                <>
                                    <StatsRow
                                        availableMode={availableMode}
                                        onToggleAvailable={() => setAvailableMode((m) => !m)}
                                        onAcceptedPress={goToAcceptedTasks}
                                    />
                                    <Text style={web.sectionTitle}>Available of Commissioners</Text>
                                    <View style={{ gap: 12, marginBottom: 36 }}>
                                        {filtered.map((c) => (
                                            <CommissionerRow key={c.id} c={c} />
                                        ))}
                                    </View>
                                </>
                            )}
                        </View>
                    </ScrollView>
                </View>
            </View>

            {/* Modals */}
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
        </SafeAreaView>
    );
}

/* ======================= SIDEBAR (WEB) ======================= */
function Sidebar({
    open,
    onToggle,
    onLogout,
    userName,
    userRole,
}: {
    open: boolean;
    onToggle: () => void;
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
                    <TouchableOpacity
                        onPress={onToggle}
                        style={[web.sideMenuBtn, !open && { marginRight: 0 }]}
                    >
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
                        active
                        onPress={() => router.push("/buddyrunner/home")}
                    />
                    <Separator />
                    <SideItem
                        label="Notifications"
                        icon="notifications-outline"
                        open={open}
                        onPress={() => router.push("/buddyrunner/notification")}
                    />
                    <Separator />
                    <SideItem
                        label="Profile"
                        icon="person-outline"
                        open={open}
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
            style={[
                web.sideItem,
                active && { backgroundColor: colors.maroon },
                !open && web.sideItemCollapsed,
            ]}
        >
            <Ionicons name={icon} size={18} color={active ? "#fff" : colors.text} />
            {open && (
                <Text style={[web.sideItemText, active && { color: "#fff", fontWeight: "700" }]}>
                    {label}
                </Text>
            )}
        </TouchableOpacity>
    );
}

/* ======================= STATS (WEB) ======================= */
function StatsRow({
    availableMode,
    onToggleAvailable,
    onAcceptedPress,
}: {
    availableMode: boolean;
    onToggleAvailable: () => void;
    onAcceptedPress: () => void;
}) {
    return (
        <View style={web.statRow}>
            <TouchableOpacity activeOpacity={0.9} style={web.statCard} onPress={onAcceptedPress}>
                <Ionicons name="time-outline" size={32} color={colors.maroon} style={{ marginBottom: 2 }} />
                <Text style={web.statLabel}>Accepted Tasks</Text>
            </TouchableOpacity>

            <View style={web.statCard}>
                <Text style={web.statValue}>7</Text>
                <Text style={web.statLabel}>Completed Tasks</Text>
            </View>

            <TouchableOpacity activeOpacity={0.9} onPress={onToggleAvailable} style={web.statCard}>
                <Text style={[web.statValue, availableMode ? web.statValueAccent : web.statValueOff]}>
                    {availableMode ? "ON" : "OFF"}
                </Text>
                <Text style={web.statLabel}>Available Mode</Text>
            </TouchableOpacity>

            <View style={web.statCard}>
                <Text style={web.statValue}>5.0</Text>
                <Text style={web.statLabel}>Rating</Text>
            </View>
        </View>
    );
}

/* ======================= ROWS (WEB) ======================= */
function ErrandRow({ data }: { data: Errand }) {
    return (
        <TouchableOpacity style={web.errandRow}>
            <View
                style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 4,
                    width: "100%",
                }}
            >
                <Text style={{ fontWeight: "900", color: colors.text, fontSize: 14 }}>
                    {data.requester}
                </Text>
                <Text style={{ color: colors.maroon, fontWeight: "700", fontSize: 12 }}>
                    View &gt;
                </Text>
            </View>

            <View style={web.pill}>
                <Text style={web.pillText}>{data.title}</Text>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6 }}>
                <Ionicons name="location-outline" size={12} color={colors.maroon} />
                <Text style={{ color: colors.text, fontSize: 11 }}>Location</Text>
            </View>
        </TouchableOpacity>
    );
}

function CommissionerRow({ c }: { c: Commissioner }) {
    return (
        <TouchableOpacity style={web.commRow}>
            <View
                style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 4,
                    width: "100%",
                }}
            >
                <Text style={{ fontWeight: "900", color: colors.text, fontSize: 14 }}>
                    {c.name}
                </Text>
                <Text style={{ color: colors.maroon, fontWeight: "700", fontSize: 12 }}>
                    View &gt;
                </Text>
            </View>

            <View style={web.pillSmall}>
                <Text style={web.pillSmallText}>{c.category}</Text>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 6 }}>
                <Ionicons name="star" size={12} color="#F59E0B" />
                <Text style={{ color: colors.text, fontSize: 11, fontWeight: "700" }}>
                    {c.rating.toFixed(1)}
                </Text>
            </View>
        </TouchableOpacity>
    );
}

/* ======================= STYLES (WEB) ======================= */
const web = StyleSheet.create({
    sidebar: { borderRightColor: "#EDE9E8", borderRightWidth: 1, backgroundColor: "#fff" },
    brand: { color: colors.text, fontWeight: "800", fontSize: 16 },

    sideMenuBtn: {
        height: 30,
        width: 30,
        borderRadius: 8,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.faint,
        marginRight: 8,
    },
    sideItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingVertical: 14,
        paddingHorizontal: 16,
    },
    sideItemCollapsed: {
        justifyContent: "center",
        paddingHorizontal: 0,
        gap: 0,
        height: 56,
    },
    sideItemText: { color: colors.text, fontSize: 14, fontWeight: "600" },

    mainArea: { flex: 1, backgroundColor: "#fff" },
    topBar: {
        height: 90,
        flexDirection: "row",
        alignItems: "center",
        borderBottomWidth: 1,
        borderBottomColor: "#EDE9E8",
        paddingHorizontal: 16,
    },
    welcome: { color: colors.text, fontSize: 18, fontWeight: "900" },

    tabsWrapper: { paddingHorizontal: 16, paddingVertical: 12, alignItems: "center" },
    tabsContainer: {
        flexDirection: "row",
        backgroundColor: colors.maroon,
        borderRadius: 12,
        padding: 4,
        width: "100%",
    },
    tabItem: {
        flex: 1,
        paddingVertical: 11,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
    },
    tabItemActive: { backgroundColor: "#fff" },
    tabText: { fontSize: 15, fontWeight: "600", color: colors.pillText },
    tabTextActive: { color: colors.pillTextActive },

    container: { width: "100%", maxWidth: 980, alignSelf: "center", paddingHorizontal: 8 },

    statRow: { flexDirection: "row", flexWrap: "nowrap", gap: 16, marginBottom: 18 },
    statCard: {
        flex: 1,
        height: 94,
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        padding: 14,
        justifyContent: "center",
        alignItems: "center",
        gap: 4,
    },
    statValue: {
        fontSize: 30,
        fontWeight: "900",
        color: colors.text,
        lineHeight: 30,
        textAlign: "center",
    },
    statValueAccent: { color: "#39d353" },
    statValueOff: { color: "#9CA3AF" },
    statLabel: {
        fontSize: 12,
        fontWeight: "700",
        color: colors.text,
        opacity: 0.85,
        marginTop: 4,
        textAlign: "center",
    },

    sectionTitle: { color: colors.text, fontWeight: "900", fontSize: 16, marginBottom: 10 },

    filterRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
    filterChip: {
        borderWidth: 1,
        borderColor: colors.maroon,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: "#fff",
    },
    filterChipActive: { backgroundColor: colors.maroon },
    filterText: { fontSize: 13, fontWeight: "700", color: colors.maroon },
    filterTextActive: { color: "#fff" },

    errandRow: {
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        paddingVertical: 10,
        paddingHorizontal: 14,
        backgroundColor: "#fff",
    },
    commRow: {
        borderWidth: 1,
        borderColor: colors.maroon,
        borderRadius: 12,
        paddingVertical: 10,
        paddingHorizontal: 14,
        backgroundColor: "#fff",
    },

    sidebarFooter: { padding: 12, gap: 10 },
    userCard: {
        backgroundColor: colors.faint,
        borderRadius: 10,
        padding: 10,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    userAvatar: {
        width: 34,
        height: 34,
        borderRadius: 999,
        backgroundColor: "#fff",
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: colors.border,
    },
    userName: { color: colors.text, fontSize: 12, fontWeight: "800" },
    userRole: { color: colors.text, fontSize: 10, opacity: 0.7 },

    logoutBtn: {
        borderWidth: 1,
        borderColor: colors.maroon,
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        backgroundColor: "#fff",
    },
    logoutText: { color: colors.maroon, fontWeight: "700" },

    pill: {
        backgroundColor: colors.maroon,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
        alignSelf: "flex-start",
    },
    pillText: { color: "#fff", fontSize: 11, fontWeight: "800" },

    /* ✅ FIX: prevent full-width stretch on web */
    pillSmall: {
        backgroundColor: colors.maroon,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
        alignSelf: "flex-start",
    },
    pillSmallText: { color: "#fff", fontSize: 11, fontWeight: "800" },
});

/* ============================= MOBILE LAYOUT ============================ */
function HomeMobile() {
    const router = useRouter();
    const pathname = usePathname();
    const [activeTab, setActiveTab] = useState<"Errands" | "Commissions">("Errands");
    const [availableMode, setAvailableMode] = useState<boolean>(true);

    const onAcceptedPressMobile = () => {
        Alert.alert("Accepted Tasks", "Navigate to your Accepted Tasks screen here.");
    };

    const goHome = () => {
        if (pathname !== "/buddyrunner/home") router.replace("/buddyrunner/home");
    };
    const goNotifications = () => {
        if (pathname !== "/buddyrunner/notification")
            router.replace("/buddyrunner/notification");
    };
    const goProfile = () => {
        if (pathname !== "/buddyrunner/profile") router.replace("/buddyrunner/profile");
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
            {Platform.OS !== "web" && <Stack.Screen options={{ animation: "none" }} />}

            {/* Top brand */}
            <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 10 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Image
                        source={require("../../assets/images/logo.png")}
                        style={{ width: 22, height: 22, resizeMode: "contain" }}
                    />
                    <Text style={{ fontWeight: "900", color: colors.text, fontSize: 18 }}>
                        GoBuddy
                    </Text>
                </View>
            </View>

            {/* Tabs */}
            <View style={m.tabsWrap}>
                <View style={m.tabsTrack}>
                    <TouchableOpacity
                        onPress={() => setActiveTab("Errands")}
                        style={[m.tab, activeTab === "Errands" && m.tabActive]}
                        activeOpacity={0.9}
                    >
                        <Text style={[m.tabText, activeTab === "Errands" && m.tabTextActive]}>
                            Errands
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setActiveTab("Commissions")}
                        style={[m.tab, activeTab === "Commissions" && m.tabActive]}
                        activeOpacity={0.9}
                    >
                        <Text style={[m.tabText, activeTab === "Commissions" && m.tabTextActive]}>
                            Commission
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 90 }}>
                {activeTab === "Commissions" ? (
                    <>
                        <MobileStatsCard
                            availableOn={availableMode}
                            rating={5.0}
                            completed={7}
                            onToggleAvailable={() => setAvailableMode((v) => !v)}
                            onAcceptedPress={onAcceptedPressMobile}
                        />
                        <Text style={m.sectionHeader}>Available Commissions</Text>
                        <View style={{ gap: 10 }}>
                            {SAMPLE_COMMISSIONS.map((c) => (
                                <CommissionerCardMobile key={c.id} c={c} />
                            ))}
                        </View>
                    </>
                ) : (
                    <>
                        <MobileStatsCard
                            availableOn={availableMode}
                            rating={5.0}
                            completed={10}
                            onToggleAvailable={() => setAvailableMode((v) => !v)}
                            onAcceptedPress={onAcceptedPressMobile}
                        />
                        <Text style={m.sectionHeader}>Available List of Errands</Text>
                        <View style={{ gap: 10 }}>
                            {SAMPLE_ERRANDS.map((e) => (
                                <ErrandCardMobile key={e.id} data={e} />
                            ))}
                        </View>
                    </>
                )}
            </ScrollView>

            <MobileBottomBar onHome={goHome} onNotifications={goNotifications} onProfile={goProfile} />
        </SafeAreaView>
    );
}

/* ============ Mobile shared components ============ */
function MobileStatsCard({
    availableOn,
    rating,
    completed,
    onToggleAvailable,
    onAcceptedPress,
}: {
    availableOn: boolean;
    rating: number;
    completed: number;
    onToggleAvailable: () => void;
    onAcceptedPress: () => void;
}) {
    return (
        <View style={m.statsCard}>
            <View style={m.statsRow}>
                <TouchableOpacity style={m.statItem} activeOpacity={0.9} onPress={onAcceptedPress}>
                    <Ionicons name="time-outline" size={32} color={colors.maroon} />
                    <Text style={m.statLabel}>Accepted Tasks</Text>
                </TouchableOpacity>

                <TouchableOpacity style={m.statItem} activeOpacity={0.9} onPress={onToggleAvailable}>
                    <Text style={[m.statBig, { color: availableOn ? "#22C55E" : "#9CA3AF" }]}>
                        {availableOn ? "ON" : "OFF"}
                    </Text>
                    <Text style={m.statLabel}>Available Mode</Text>
                </TouchableOpacity>
            </View>

            <View style={[m.statsRow, { marginTop: 10 }]}>
                <View style={m.statItem}>
                    <Text style={m.statBig}>{rating.toFixed(1)}</Text>
                    <Text style={m.statLabel}>Rates</Text>
                </View>

                <View style={m.statItem}>
                    <Text style={[m.statBig, { color: colors.maroon }]}>{completed}</Text>
                    <Text style={m.statLabel}>Completed Tasks</Text>
                </View>
            </View>
        </View>
    );
}

/* Mobile Errand Card */
function ErrandCardMobile({ data }: { data: Errand }) {
    return (
        <TouchableOpacity
            style={{
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 12,
                padding: 12,
                backgroundColor: "#fff",
            }}
        >
            <View
                style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 4,
                }}
            >
                <Text style={{ fontWeight: "900", color: colors.text, fontSize: 14 }}>
                    {data.requester}
                </Text>
                <Text style={{ color: colors.maroon, fontWeight: "700", fontSize: 12 }}>
                    View &gt;
                </Text>
            </View>

            <View
                style={{
                    backgroundColor: colors.maroon,
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: 999,
                    alignSelf: "flex-start",
                }}
            >
                <Text style={{ color: "#fff", fontWeight: "800", fontSize: 11 }}>{data.title}</Text>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6 }}>
                <Ionicons name="location-outline" size={12} color={colors.maroon} />
                <Text style={{ color: colors.text, fontSize: 11 }}>Location</Text>
            </View>
        </TouchableOpacity>
    );
}

/* Mobile Commissioner Card */
function CommissionerCardMobile({ c }: { c: Commissioner }) {
    return (
        <TouchableOpacity
            style={{
                borderWidth: 1,
                borderColor: colors.maroon,
                borderRadius: 12,
                padding: 12,
                backgroundColor: "#fff",
            }}
        >
            <View
                style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 4,
                }}
            >
                <Text style={{ fontWeight: "900", color: colors.text, fontSize: 14 }}>{c.name}</Text>
                <Text style={{ color: colors.maroon, fontWeight: "700", fontSize: 12 }}>View &gt;</Text>
            </View>

            <View
                style={{
                    backgroundColor: colors.maroon,
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: 999,
                    alignSelf: "flex-start",
                }}
            >
                <Text style={{ color: "#fff", fontWeight: "800", fontSize: 11 }}>{c.category}</Text>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 6 }}>
                <Ionicons name="star" size={12} color="#F59E0B" />
                <Text style={{ color: colors.text, fontSize: 11, fontWeight: "700" }}>{c.rating.toFixed(1)}</Text>
            </View>
        </TouchableOpacity>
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
            <TouchableOpacity style={m.bottomItem} onPress={onNotifications} activeOpacity={0.9}>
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
    tabsWrap: { paddingHorizontal: 16, paddingBottom: 8 },
    tabsTrack: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.maroon,
        borderRadius: 14,
        padding: 6,
    },
    tab: {
        flex: 1,
        height: 42,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
    },
    tabActive: {
        backgroundColor: "#fff",
        borderWidth: 2,
        borderColor: colors.maroon,
        ...(Platform.OS === 'web' ? { boxShadow: '0px 4px 12px rgba(0,0,0,0.06)' } : {}),

        elevation: 2,
    },
    tabText: { fontSize: 15, fontWeight: "700", color: "#fff" },
    tabTextActive: { color: colors.text },

    sectionHeader: { color: colors.text, fontWeight: "900", marginVertical: 12 },

    statsCard: {
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        padding: 14,
        backgroundColor: "#fff",
        marginBottom: 14,
    },
    statsRow: { flexDirection: "row", gap: 18 },
    statItem: { flex: 1, alignItems: "center" },
    statBig: {
        fontSize: 28,
        fontWeight: "900",
        color: colors.text,
        lineHeight: 30,
        marginTop: 2,
        textAlign: "center",
    },
    statLabel: {
        marginTop: 6,
        fontSize: 11,
        fontWeight: "700",
        color: colors.text,
        opacity: 0.85,
        textAlign: "center",
    },

    bottomBar: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: 91,
        backgroundColor: colors.maroon,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-around",
        paddingHorizontal: 16,
        paddingBottom: 30,
        paddingTop: 10,
    },
    bottomItem: { alignItems: "center", justifyContent: "center" },
    bottomText: { color: "#fff", fontSize: 12, marginTop: 4 },
});
