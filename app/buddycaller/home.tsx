import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import React from "react";
import {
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
    { id: "1", title: "Buy Food", status: "In Progress", requester: "Patricia Momo" },
    { id: "2", title: "Pick Up Laundry", status: "Pending", requester: "Jade Cruz" },
    { id: "3", title: "Deliver Package", status: "Completed", requester: "Mark Dela Cruz" },
];

const SAMPLE_COMMISSIONS: Commissioner[] = [
    { id: "1", name: "Patricia Momo", category: "Logos", rating: 5.0 },
    { id: "2", name: "Abby Abellon", category: "Videography", rating: 4.0 },
    { id: "3", name: "Gwyn Razonable", category: "Logos", rating: 5.0 },
    { id: "4", name: "Kai Apostol", category: "Photography", rating: 5.0 },
    { id: "5", name: "Aubrey Joy Alido", category: "Posters", rating: 5.0 },
];

const CATEGORIES = ["All", "Logos", "Posters", "Videography", "Photography"] as const;

/* ===================== AUTH PROFILE HOOK ===================== */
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
            if (!user) { setLoading(false); return; }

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

/* ================= CONFIRM MODAL ================= */
function ConfirmModal({
    visible, title, message, onCancel, onConfirm,
}: {
    visible: boolean; title: string; message: string;
    onCancel: () => void; onConfirm: () => void;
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
        width: 360, maxWidth: "100%", backgroundColor: "#fff", borderRadius: 14, padding: 18,
    },
    title: { color: colors.text, fontSize: 16, fontWeight: "900", marginBottom: 6 },
    msg: { color: colors.text, fontSize: 13, opacity: 0.9, marginBottom: 14 },
    actions: { flexDirection: "row", justifyContent: "flex-end", gap: 10 },
    btnGhost: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, backgroundColor: "#EEE" },
    btnGhostText: { color: colors.text, fontWeight: "700" },
    btnSolid: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, backgroundColor: colors.maroon },
    btnSolidText: { color: "#fff", fontWeight: "700" },
});

/* ================= SUCCESS MODAL ================= */
function SuccessModal({
    visible, title = "Logged out", message = "You have logged out.", onClose,
}: {
    visible: boolean; title?: string; message?: string; onClose: () => void;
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
    const [open, setOpen] = React.useState(true);
    const [activeTab, setActiveTab] = React.useState<"Errands" | "Commissions">("Errands");
    const [activeCategory, setActiveCategory] =
        React.useState<(typeof CATEGORIES)[number]>("All");

    // 🔒 Logout flow states
    const [confirmOpen, setConfirmOpen] = React.useState(false);
    const [successOpen, setSuccessOpen] = React.useState(false);
    const [loggingOut, setLoggingOut] = React.useState(false);

    const { loading, firstName, fullName, roleLabel } = useAuthProfile();

    React.useEffect(() => {
        const { data: sub } = supabase.auth.onAuthStateChange((event) => {
            if (event === "SIGNED_OUT") setSuccessOpen(true);
        });
        return () => sub?.subscription?.unsubscribe?.();
    }, []);

    const filtered = React.useMemo(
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
        } catch (e) {
            console.warn("signOut error:", e);
        } finally {
            setLoggingOut(false);
        }
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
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
                title="Logged out"
                message="You have logged out."
                onClose={() => {
                    setSuccessOpen(false);
                    router.replace("/login");
                }}
            />

            <View style={{ flex: 1, flexDirection: "row" }}>
                <Sidebar
                    open={open}
                    onToggle={() => setOpen((v) => !v)}
                    onLogout={requestLogout}
                    userName={fullName}
                    userRole={roleLabel}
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
                                    <View style={web.bigCardsRow}>
                                        {/* Navigate to errand form on web */}
                                        <BigActionCard
                                            title="Post an Errand"
                                            icon="document-text-outline"
                                            filled
                                            onPress={() => router.push("/buddycaller/errand_form")}
                                        />
                                        <BigActionCard title="Scheduled Errands" icon="calendar-outline" />
                                    </View>

                                    <Text style={web.sectionTitle}>Posted Errands</Text>
                                    <View style={{ gap: 12, marginBottom: 36 }}>
                                        {SAMPLE_ERRANDS.map((e) => (
                                            <ErrandRow key={e.id} data={e} />
                                        ))}
                                    </View>
                                </>
                            ) : (
                                <>
                                    <View style={web.bigCardsRow}>
                                        <BigActionCard
                                            title="Post Commission"
                                            icon="document-text-outline"
                                            filled
                                            onPress={() => router.push("/buddycaller/commission_form")} // ← add this
                                        />
                                        <BigActionCard title="My Requests" icon="calendar-outline" />
                                    </View>

                                    <Text style={web.sectionTitle}>Available List of Commissioners</Text>

                                    <View style={web.filterRow}>
                                        {CATEGORIES.map((cat) => (
                                            <TouchableOpacity
                                                key={cat}
                                                style={[web.filterChip, activeCategory === cat && web.filterChipActive]}
                                                onPress={() => setActiveCategory(cat)}
                                            >
                                                <Text
                                                    style={[
                                                        web.filterText,
                                                        activeCategory === cat && web.filterTextActive,
                                                    ]}
                                                >
                                                    {cat}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>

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
        </SafeAreaView>
    );
}

/* ======================= SIDEBAR (WEB) ======================= */
function Sidebar({
    open, onToggle, onLogout, userName, userRole,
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
                        active
                        onPress={() => router.push("/buddycaller/home")}
                    />
                    <Separator />
                    <SideItem
                        label="Notifications"
                        icon="notifications-outline"
                        open={open}
                        onPress={() => router.push("/buddycaller/notification")}
                    />
                    <Separator />
                    <SideItem
                        label="Profile"
                        icon="person-outline"
                        open={open}
                        onPress={() => router.push("/buddycaller/profile")}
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
    label, icon, open, active, onPress,
}: {
    label: string; icon: any; open: boolean; active?: boolean; onPress?: () => void;
}) {
    return (
        <TouchableOpacity
            activeOpacity={0.9}
            onPress={onPress}
            style={[web.sideItem, active && { backgroundColor: colors.maroon }, !open && web.sideItemCollapsed]}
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

/* ======================= BIG ACTION CARD (WEB) ======================= */
function BigActionCard({
    title,
    icon,
    filled,
    onPress,
}: {
    title: string;
    icon: any;
    filled?: boolean;
    onPress?: () => void;
}) {
    return (
        <TouchableOpacity
            activeOpacity={0.9}
            onPress={onPress}
            style={[
                web.bigCard,
                filled
                    ? { backgroundColor: colors.maroon }
                    : { backgroundColor: "#fff", borderColor: colors.border, borderWidth: 1.2 },
            ]}
        >
            <Ionicons name={icon} size={44} color={filled ? "#fff" : colors.maroon} style={{ marginBottom: 16 }} />
            <Text style={{ color: filled ? "#fff" : colors.text, fontSize: 16, fontWeight: "700" }}>
                {title}
            </Text>
        </TouchableOpacity>
    );
}

/* ======================= ROWS (WEB) ======================= */
function ErrandRow({ data }: { data: Errand }) {
    return (
        <TouchableOpacity style={web.errandRow}>
            <View style={{ flex: 1, gap: 6 }}>
                <Text style={{ fontWeight: "800", color: colors.text, fontSize: 14 }}>{data.title}</Text>
                <View style={web.pill}><Text style={web.pillText}>{data.status}</Text></View>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <Ionicons name="walk-outline" size={12} color={colors.maroon} />
                    <Text style={{ color: colors.text, fontSize: 11 }}>{data.requester}</Text>
                </View>
            </View>
            <Text style={{ color: colors.maroon, fontWeight: "700", fontSize: 12 }}>View &gt;</Text>
        </TouchableOpacity>
    );
}

function CommissionerRow({ c }: { c: Commissioner }) {
    return (
        <TouchableOpacity style={web.commRow}>
            <View style={{ flex: 1, gap: 6 }}>
                <Text style={{ color: colors.text, fontWeight: "800", fontSize: 14 }}>{c.name}</Text>
                <View style={web.pillSmall}><Text style={web.pillSmallText}>{c.category}</Text></View>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    <Ionicons name="star" size={12} color="#F59E0B" />
                    <Text style={{ color: colors.text, fontWeight: "700", fontSize: 11 }}>
                        {c.rating.toFixed(1)}
                    </Text>
                </View>
            </View>
            <Text style={{ color: colors.maroon, fontWeight: "700", fontSize: 12 }}>View Profile &gt;</Text>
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
        flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 14, paddingHorizontal: 16,
    },
    sideItemCollapsed: { justifyContent: "center", paddingHorizontal: 0, gap: 0, height: 56 },
    sideItemText: { color: colors.text, fontSize: 14, fontWeight: "600" },

    mainArea: { flex: 1, backgroundColor: "#fff" },
    topBar: {
        height: 90, flexDirection: "row", alignItems: "center",
        borderBottomWidth: 1, borderBottomColor: "#EDE9E8", paddingHorizontal: 16,
    },
    welcome: { color: colors.text, fontSize: 18, fontWeight: "900" },

    tabsWrapper: { paddingHorizontal: 16, paddingVertical: 12, alignItems: "center" },
    tabsContainer: { flexDirection: "row", backgroundColor: colors.maroon, borderRadius: 12, padding: 4, width: "100%" },
    tabItem: { flex: 1, paddingVertical: 11, borderRadius: 10, alignItems: "center", justifyContent: "center" },
    tabItemActive: { backgroundColor: "#fff" },
    tabText: { fontSize: 15, fontWeight: "600", color: colors.pillText },
    tabTextActive: { color: colors.pillTextActive },

    container: { width: "100%", maxWidth: 980, alignSelf: "center", paddingHorizontal: 8 },

    bigCardsRow: { flexDirection: "row", gap: 22, flexWrap: "wrap", marginBottom: 22 },
    bigCard: {
        flex: 1, minWidth: 360, height: 170, borderRadius: 12, padding: 22,
        justifyContent: "center", alignItems: "center",
    },

    sectionTitle: { color: colors.text, fontWeight: "900", fontSize: 16, marginBottom: 10 },

    filterRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 16 },
    filterChip: {
        borderWidth: 1, borderColor: colors.maroon, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: "#fff",
    },
    filterChipActive: { backgroundColor: colors.maroon },
    filterText: { fontSize: 13, fontWeight: "700", color: colors.maroon },
    filterTextActive: { color: "#fff" },

    errandRow: {
        borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14,
        backgroundColor: "#fff", flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    },
    commRow: {
        borderWidth: 1, borderColor: colors.maroon, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14,
        backgroundColor: "#fff", flexDirection: "row", alignItems: "center", justifyContent: "space-between",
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

    pill: { backgroundColor: colors.maroon, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, alignSelf: "flex-start" },
    pillText: { color: "#fff", fontSize: 11, fontWeight: "800" },
    pillSmall: { backgroundColor: colors.maroon, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, alignSelf: "flex-start" },
    pillSmallText: { color: "#fff", fontSize: 11, fontWeight: "800" },
});

/* ============================= MOBILE LAYOUT ============================ */
function HomeMobile() {
    const router = useRouter();
    const isWeb = Platform.OS === "web";
    const { loading, firstName } = useAuthProfile();

    const [activeTab, setActiveTab] = React.useState<"Errands" | "Commissions">("Errands");
    const [activeCategory, setActiveCategory] =
        React.useState<(typeof CATEGORIES)[number]>("All");

    const filtered = React.useMemo(
        () =>
            activeCategory === "All"
                ? SAMPLE_COMMISSIONS
                : SAMPLE_COMMISSIONS.filter((c) => c.category === activeCategory),
        [activeCategory]
    );

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
            {!isWeb && <Stack.Screen options={{ animation: "none" }} />}

            {/* Top brand */}
            <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 10 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Image source={require("../../assets/images/logo.png")} style={{ width: 22, height: 22, resizeMode: "contain" }} />
                    <Text style={{ fontWeight: "900", color: colors.text, fontSize: 18 }}>GoBuddy</Text>
                </View>
            </View>

            {/* Small welcome */}
            <Text style={{ paddingHorizontal: 16, color: colors.text, fontWeight: "800", fontSize: 16, marginBottom: 6 }}>
                {loading ? "Loading…" : `Welcome back, ${firstName || "User"}!`}
            </Text>

            {/* Tabs */}
            <View style={m.tabsWrap}>
                <View style={m.tabsTrack}>
                    <TouchableOpacity onPress={() => setActiveTab("Errands")} style={[m.tab, activeTab === "Errands" && m.tabActive]} activeOpacity={0.9}>
                        <Text style={[m.tabText, activeTab === "Errands" && m.tabTextActive]}>Errands</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setActiveTab("Commissions")} style={[m.tab, activeTab === "Commissions" && m.tabActive]} activeOpacity={0.9}>
                        <Text style={[m.tabText, activeTab === "Commissions" && m.tabTextActive]}>Commissions</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 90 }}>
                {activeTab === "Errands" ? (
                    <>
                        <View style={m.twoUp}>
                            {/* Navigate to errand form on mobile */}
                            <OutlineButton
                                label="Post an Errand"
                                icon="document-text-outline"
                                onPress={() => router.push("/buddycaller/errand_form")}
                            />
                            <OutlineButton label="Scheduled Errands" icon="calendar-outline" />
                        </View>

                        <Text style={{ color: colors.text, fontWeight: "900", marginBottom: 10 }}>Posted Errands</Text>
                        <View style={{ gap: 10 }}>
                            {SAMPLE_ERRANDS.map((e) => (<ErrandCardMobile key={e.id} data={e} />))}
                        </View>
                    </>
                ) : (
                    <>
                        <View style={m.twoUp}>
                            <OutlineButton label="Request Commission" icon="document-text-outline"
                                onPress={() => router.push("/buddycaller/commission_form")} />
                            <OutlineButton label="My Requests" icon="document-text-outline"
                            />

                        </View>

                        <Text style={{ color: colors.text, fontWeight: "900", marginBottom: 10 }}>
                            Available List of Commissioners
                        </Text>

                        <View style={m.filterRow}>
                            {CATEGORIES.map((cat) => (
                                <TouchableOpacity
                                    key={cat}
                                    style={[m.filterChip, activeCategory === cat && m.filterChipActive]}
                                    onPress={() => setActiveCategory(cat)}
                                >
                                    <Text style={[m.filterText, activeCategory === cat && m.filterTextActive]}>{cat}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <View style={{ gap: 10 }}>
                            {filtered.map((c) => (<CommissionerCardMobile key={c.id} c={c} />))}
                        </View>
                    </>
                )}
            </ScrollView>

            {/* Bottom navigation: replace (no animation) */}
            <MobileBottomBar
                onHome={() => router.replace("/buddycaller/home")}
                onNotifications={() => router.replace("/buddycaller/notification")}
                onProfile={() => router.replace("/buddycaller/profile")}
            />
        </SafeAreaView>
    );
}

/* ---- Mobile bottom nav ---- */
function MobileBottomBar({
    onHome, onNotifications, onProfile,
}: { onHome: () => void; onNotifications: () => void; onProfile: () => void; }) {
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

/* Mobile helpers */
function OutlineButton({
    label,
    icon,
    onPress,
}: {
    label: string;
    icon: any;
    onPress?: () => void; // allow click
}) {
    return (
        <TouchableOpacity
            activeOpacity={0.9}
            onPress={onPress}
            style={{
                flex: 1, borderWidth: 1, borderColor: colors.maroon, borderRadius: 12,
                paddingVertical: 14, alignItems: "center", gap: 6, backgroundColor: "#fff",
            }}
        >
            <Ionicons name={icon} size={22} color={colors.maroon} />
            <Text style={{ color: colors.text, fontWeight: "700", fontSize: 12, textAlign: "center" }}>{label}</Text>
        </TouchableOpacity>
    );
}

function ErrandCardMobile({ data }: { data: Errand }) {
    return (
        <TouchableOpacity
            style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 10, backgroundColor: "#fff" }}
        >
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                <Text style={{ fontWeight: "900", color: colors.text, fontSize: 14 }}>{data.title}</Text>
                <Text style={{ color: colors.maroon, fontWeight: "700", fontSize: 12 }}>View &gt;</Text>
            </View>

            <View style={{ backgroundColor: colors.maroon, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, alignSelf: "flex-start" }}>
                <Text style={{ color: "#fff", fontWeight: "800", fontSize: 11 }}>{data.status}</Text>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6 }}>
                <Ionicons name="walk-outline" size={12} color={colors.maroon} />
                <Text style={{ color: colors.text, fontSize: 11 }}>{data.requester}</Text>
            </View>
        </TouchableOpacity>
    );
}

function CommissionerCardMobile({ c }: { c: Commissioner }) {
    return (
        <TouchableOpacity
            style={{ borderWidth: 1, borderColor: colors.maroon, borderRadius: 12, padding: 10, backgroundColor: "#fff" }}
        >
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                <Text style={{ fontWeight: "900", color: colors.text, fontSize: 14 }}>{c.name}</Text>
                <Text style={{ color: colors.maroon, fontWeight: "700", fontSize: 12 }}>View Profile &gt;</Text>
            </View>

            <View style={{ backgroundColor: colors.maroon, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, alignSelf: "flex-start" }}>
                <Text style={{ color: "#fff", fontWeight: "800", fontSize: 11 }}>{c.category}</Text>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 6 }}>
                <Ionicons name="star" size={12} color="#F59E0B" />
                <Text style={{ color: colors.text, fontSize: 11, fontWeight: "700" }}>{c.rating.toFixed(1)}</Text>
            </View>
        </TouchableOpacity>
    );
}

/* --------- MOBILE styles --------- */
const m = StyleSheet.create({
    tabsWrap: { paddingHorizontal: 16, paddingBottom: 8 },
    tabsTrack: { flexDirection: "row", alignItems: "center", backgroundColor: colors.maroon, borderRadius: 14, padding: 6 },
    tab: { flex: 1, height: 42, borderRadius: 10, alignItems: "center", justifyContent: "center" },
    tabActive: {
        backgroundColor: "#fff",
        borderWidth: 2, borderColor: colors.maroon, elevation: 2,
    },
    tabText: { fontSize: 15, fontWeight: "700", color: "#fff" },
    tabTextActive: { color: colors.text },

    twoUp: { flexDirection: "row", gap: 16, marginBottom: 18 },

    filterRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 16 },
    filterChip: {
        borderWidth: 1, borderColor: colors.maroon, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, backgroundColor: "#fff",
    },
    filterChipActive: { backgroundColor: colors.maroon },
    filterText: { fontSize: 13, fontWeight: "700", color: colors.maroon },
    filterTextActive: { color: "#fff" },

    bottomBar: {
        position: "absolute", left: 0, right: 0, bottom: 0, height: 91, backgroundColor: colors.maroon,
        flexDirection: "row", alignItems: "center", justifyContent: "space-around",
        paddingHorizontal: 16, paddingBottom: 30, paddingTop: 10,
    },
    bottomItem: { alignItems: "center", justifyContent: "center" },
    bottomText: { color: "#fff", fontSize: 12, marginTop: 4 },
});
