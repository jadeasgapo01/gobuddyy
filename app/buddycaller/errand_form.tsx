// app/buddycaller/errand_form.tsx
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { SafeAreaView as SAView } from "react-native-safe-area-context";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    Alert,
    Modal,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from "react-native";

const colors = {
    maroon: "#8B0000",
    light: "#FAF6F5",
    border: "#E5C8C5",
    text: "#531010",
    faint: "#F7F1F0",
    white: "#FFFFFF",
};

const CATEGORY_OPTIONS = [
    "Food",
    "Deliver Items",
    "School Materials",
    "Printing"
] as const;

/* ---------- Tiny dropdown: web inline; native anchored modal ---------- */
function Dropdown({
    value,
    placeholder,
    onSelect,
    options,
}: {
    value?: string;
    placeholder?: string;
    onSelect: (v: string) => void;
    options: readonly string[];
}) {
    const [open, setOpen] = useState(false);
    const isWeb = Platform.OS === "web";
    // anchor for native modal positioning
    const controlRef = useRef<View | null>(null);
    const [anchor, setAnchor] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

    const openDropdown = () => {
        if (isWeb) {
            setOpen((v) => !v);
            return;
        }
        controlRef.current?.measureInWindow((x, y, w, h) => {
            setAnchor({ x, y, w, h });
            setOpen(true);
        });
    };
    const closeDropdown = () => setOpen(false);

    return (
        <>
            <View ref={controlRef} style={s.selectRow}>
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={openDropdown}
                    accessibilityRole="button"
                    style={[s.input as any, s.selectInput as any]}
                >
                    <Text style={{ color: value ? colors.text : colors.border }}>
                        {value || placeholder || "Select…"}
                    </Text>
                </TouchableOpacity>

                {/* centered right-side caret */}
                <View pointerEvents="none" style={s.caretWrap}>
                    <Ionicons name={open ? "chevron-up" : "chevron-down"} size={18} color={colors.maroon} />
                </View>

                {/* WEB: inline panel */}
                {isWeb && open && (
                    <View style={s.dropdownPanel}>
                        <ScrollView style={{ maxHeight: 220, backgroundColor: "transparent" }}>
                            {options.map((opt) => (
                                <TouchableOpacity
                                    key={opt}
                                    onPress={() => {
                                        onSelect(opt);
                                        closeDropdown();
                                    }}
                                    style={s.dropdownItem}
                                    activeOpacity={0.8}
                                >
                                    <Text style={s.dropdownItemText}>{opt}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                )}
            </View>

            {/* NATIVE: top-level Modal so options float above everything else */}
            {!isWeb && open && (
                <Modal transparent animationType="fade" onRequestClose={closeDropdown}>
                    {/* tap outside to close */}
                    <TouchableWithoutFeedback onPress={closeDropdown}>
                        <View style={s.modalBackdrop} />
                    </TouchableWithoutFeedback>

                    {/* dropdown panel anchored under the field */}
                    <View
                        pointerEvents="box-none"
                        style={[
                            s.modalRoot,
                            anchor ? { top: anchor.y + anchor.h, left: anchor.x, width: anchor.w } : { top: 0, left: 0, right: 0 },
                        ]}
                    >
                        <View style={s.dropdownPanelNative}>
                            <ScrollView style={{ maxHeight: 260 }}>
                                {options.map((opt) => (
                                    <TouchableOpacity
                                        key={opt}
                                        onPress={() => {
                                            onSelect(opt);
                                            closeDropdown();
                                        }}
                                        style={s.dropdownItem}
                                        activeOpacity={0.8}
                                    >
                                        <Text style={s.dropdownItemText}>{opt}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    </View>
                </Modal>
            )}
        </>
    );
}

function MobileConfirmBar({
    label,
    onPress,
    showSubtotal = false,
    subtotalLabel = "Subtotal",
}: {
    label: string;
    onPress: () => void;
    showSubtotal?: boolean;
    subtotalLabel?: string;
}) {
    return (
        <View style={bar.root}>
            {showSubtotal && (
                <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
                    <Text style={bar.subtotalText}>{subtotalLabel}</Text>
                </View>
            )}

            <View style={{ padding: 16, paddingTop: 10, paddingBottom: 20 }}>
                <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={bar.cta}>
                    <Text style={bar.ctaText}>{label}</Text>
                </TouchableOpacity>
            </View>

            {/* Paint the device's bottom inset on BOTH iOS & Android */}
            <SAView edges={["bottom"]} style={bar.bottomBleed} pointerEvents="none" />
        </View>
    );
}

const bar = StyleSheet.create({
    root: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: colors.maroon, // full-bleed
    },
    bottomBleed: {
        backgroundColor: colors.maroon, // colors the safe-area inset
    },
    subtotalText: { color: "#fff", fontWeight: "700" },
    cta: {
        backgroundColor: "#fff",
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 14,
    },
    ctaText: { color: colors.maroon, fontWeight: "800" },
})

type ItemRow = { id: string; name: string; qty: string };

export default function ErrandForm() {
    const router = useRouter();
    const isWeb = Platform.OS === "web";

    // steps
    const [step, setStep] = useState<"FORM" | "SUMMARY">("FORM");
    const [showTerms, setShowTerms] = useState(false);
    const [agree, setAgree] = useState(false);

    // form state
    const [title, setTitle] = useState("");
    const [desc, setDesc] = useState("");
    const [category, setCategory] = useState<string>("");
    const [items, setItems] = useState<ItemRow[]>([{ id: "0", name: "", qty: "" }]);
    const [estPrice, setEstPrice] = useState("");

    // web: hide scrollbar
    useEffect(() => {
        if (Platform.OS !== "web") return;
        const id = "errand-scrollbar-style-hidden";
        if (document.getElementById(id)) return;
        const style = document.createElement("style");
        style.id = id;
        style.innerHTML =
            `[data-errandscroll="1"]{ scrollbar-width:none !important; -ms-overflow-style:none !important;}
       [data-errandscroll="1"]::-webkit-scrollbar{ width:0 !important; height:0 !important;}`;
        document.head.appendChild(style);
    }, []);

    // full-screen on native; centered popup on web
    const Wrapper: React.ComponentType<any> = useMemo(() => {
        if (isWeb) {
            return ({ children }: any) => (
                <View style={s.webOverlay}>
                    <View style={s.webCard}>{children}</View>
                </View>
            );
        }
        return ({ children }: any) => <SafeAreaView style={{ flex: 1, backgroundColor: colors.light }}>{children}</SafeAreaView>;
    }, [isWeb]);

    const close = () => router.back();

    const addItem = () => setItems((p) => [...p, { id: String(Date.now() + Math.random()), name: "", qty: "" }]);
    const updateItem = (id: string, patch: Partial<ItemRow>) => setItems((p) => p.map((it) => (it.id === id ? { ...it, ...patch } : it)));
    const removeItem = (id: string) => setItems((p) => p.filter((it) => it.id !== id));

    // submit form → go to summary
    const handleSubmit = () => {
        if (!title.trim()) return Alert.alert("Error", "Please enter an errand title.");
        if (!desc.trim()) return Alert.alert("Error", "Please enter an errand description.");
        if (!category) return Alert.alert("Error", "Please select a category.");
        setStep("SUMMARY");
    };

    const confirmErrand = () => {
        if (!agree) return Alert.alert("Error", "Please agree to Terms and Conditions.");
        Alert.alert("Success", "Errand request submitted!");
        router.back();
    };

    /* ---------- Terms Modal ---------- */
    const TermsModal = () => (
        <View style={terms.overlay}>
            <View style={s.webCard}>
                <View style={s.cardBody}>
                    <View style={s.headerRow}>
                        <Text style={s.headerText}>Terms and Conditions</Text>
                        <TouchableOpacity onPress={() => setShowTerms(false)} accessibilityRole="button">
                            <Text style={s.closeX}>X</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView
                        style={{ flex: 1 }}
                        contentContainerStyle={{ paddingHorizontal: 4, paddingBottom: 12 }}
                        showsVerticalScrollIndicator={false}
                        {...(isWeb ? { dataSet: { errandscroll: "1" } as any } : {})}
                    >
                        <Text style={terms.sectionTitle}>1. Acceptance</Text>
                        <Text style={terms.bodyText}>
                            By posting an errand, you agree to GoBuddy’s terms of service and community guidelines.
                        </Text>

                        <Text style={terms.sectionTitle}>2. Responsibilities</Text>
                        <Text style={terms.bodyText}>
                            Provide accurate details, respect delivery schedules, and comply with campus policies and local laws.
                        </Text>

                        <Text style={terms.sectionTitle}>3. Payments & Issues</Text>
                        <Text style={terms.bodyText}>
                            Payments follow app policy. For disputes or cancellations, use in-app support and refund rules.
                        </Text>
                    </ScrollView>

                    <View style={s.actionsRow}>
                        <TouchableOpacity style={s.goBackButton} onPress={() => setShowTerms(false)}>
                            <Text style={s.goBackText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={s.primaryBtn}
                            onPress={() => {
                                setAgree(true);
                                setShowTerms(false);
                            }}
                        >
                            <Text style={s.primaryBtnText}>Agree</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </View>
    );

    /* ---------- SUMMARY screen ---------- */
    if (step === "SUMMARY") {
        const summaryContent = (
            <View style={{ flex: 1 }}>
                <Text style={s.summaryTitle}>Errand Summary</Text>

                <View style={s.summaryList}>
                    <Text style={s.summaryLine}>
                        <Text style={s.summaryLabel}>Title:</Text> {title}
                    </Text>
                    <Text style={s.summaryLine}>
                        <Text style={s.summaryLabel}>Description:</Text> {desc}
                    </Text>
                    <Text style={s.summaryLine}>
                        <Text style={s.summaryLabel}>Category:</Text> {category}
                    </Text>

                    <Text style={[s.summaryLine, { marginBottom: 4 }]}>
                        <Text style={s.summaryLabel}>Items:</Text>
                    </Text>
                    {items.map((it) => (
                        <Text key={it.id} style={s.summaryBullet}>
                            • {it.name} ({it.qty})
                        </Text>
                    ))}

                    <Text style={[s.summaryLine, { marginTop: 6 }]}>
                        <Text style={s.summaryLabel}>Estimated Price:</Text> {estPrice}
                    </Text>
                </View>

                <TouchableOpacity style={s.termsRow} onPress={() => setShowTerms(true)}>
                    <View style={[s.checkbox, agree && s.checkboxSelected]}>
                        {agree && <Ionicons name="checkmark" size={12} color="white" />}
                    </View>
                    <Text style={s.termsText}>I agree to the Terms and Conditions</Text>
                </TouchableOpacity>
            </View>
        );

        if (isWeb) {
            return (
                <View style={s.webOverlay}>
                    <View style={s.webCard}>
                        <View style={s.cardBody}>
                            <View style={s.headerRow}>
                                <Text style={s.headerText}>Errand Summary</Text>
                                <TouchableOpacity onPress={() => setStep("FORM")} accessibilityRole="button">
                                    <Text style={s.closeX}>X</Text>
                                </TouchableOpacity>
                            </View>

                            <ScrollView
                                style={{ flex: 1 }}
                                contentContainerStyle={{ padding: 12 }}
                                showsVerticalScrollIndicator={false}
                                {...(isWeb ? { dataSet: { errandscroll: "1" } as any } : {})}
                            >
                                <View style={s.summaryCard}>{summaryContent}</View>
                            </ScrollView>

                            <View style={s.actionsRow}>
                                <TouchableOpacity style={s.goBackButton} onPress={() => setStep("FORM")}>
                                    <Text style={s.goBackText}>Go Back</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={s.primaryBtn} onPress={confirmErrand}>
                                    <Text style={s.primaryBtnText}>Confirm</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                    {showTerms && <TermsModal />}
                </View>
            );
        }

        // MOBILE SUMMARY
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: colors.light }}>
                <View style={s.mobileHeader}>
                    <TouchableOpacity onPress={() => setStep("FORM")} style={s.backBtn} accessibilityRole="button">
                        <Ionicons name="chevron-back" size={22} color={colors.maroon} />
                    </TouchableOpacity>
                </View>
                <View style={s.mobileDivider} />

                <ScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={{ padding: 16, paddingBottom: 120 }} // allow for fixed bar
                >
                    <View style={s.summaryCard}>{summaryContent}</View>
                </ScrollView>

                {/* Full-bleed bottom confirm bar */}
                <MobileConfirmBar label="Confirm" onPress={confirmErrand} />

                {showTerms && <TermsModal />}
            </SafeAreaView>
        );
    }

    /* ---------- ORIGINAL FORM ---------- */
    return (
        <Wrapper>
            {/* make sure mobile root fills height so footer can pin to screen bottom */}
            <View style={isWeb ? s.cardBody : s.mobileRoot}>
                {/* Header */}
                {isWeb ? (
                    <View style={s.headerRow}>
                        <Text style={s.headerText}>Request New Errand</Text>
                        <TouchableOpacity onPress={close} accessibilityRole="button">
                            <Text style={s.closeX}>X</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <>
                        <View style={s.mobileHeader}>
                            <TouchableOpacity onPress={close} style={s.backBtn} accessibilityRole="button">
                                <Ionicons name="chevron-back" size={22} color={colors.maroon} />
                            </TouchableOpacity>
                            <Text style={s.mobileHeaderTitle}>Post an Errand</Text>
                        </View>
                        <View style={s.mobileDivider} />
                    </>
                )}

                <ScrollView
                    style={isWeb ? { flex: 1 } : undefined}
                    contentContainerStyle={
                        isWeb ? s.formAreaWeb : [s.formAreaMobile, { paddingBottom: 160 /* space for fixed bar */ }]
                    }
                    keyboardShouldPersistTaps="handled"
                    scrollEnabled
                    showsVerticalScrollIndicator={false}
                    {...(isWeb ? { dataSet: { errandscroll: "1" } as any } : {})}
                >
                    {/* Title */}
                    <Text style={[s.label, !isWeb && s.labelFirst]}>Errand Title:</Text>
                    <TextInput
                        placeholder=" "
                        value={title}
                        onChangeText={setTitle}
                        style={s.input}
                        placeholderTextColor={colors.border}
                    />

                    {/* Description */}
                    <Text style={s.label}>Errand Description:</Text>
                    <TextInput
                        placeholder=" "
                        multiline
                        value={desc}
                        onChangeText={setDesc}
                        style={[s.input, s.textArea]}
                        placeholderTextColor={colors.border}
                    />

                    {/* Category */}
                    <Text style={s.label}>Category</Text>
                    <Dropdown value={category} onSelect={setCategory} options={CATEGORY_OPTIONS} placeholder="Select Category" />

                    {/* Items */}
                    <Text style={s.sectionTitle}>Items</Text>
                    {items.map((it) => (
                        <View key={it.id} style={s.itemsRow}>
                            <TextInput
                                value={it.name}
                                onChangeText={(t) => updateItem(it.id, { name: t })}
                                placeholder="ex. Banana"
                                placeholderTextColor={colors.border}
                                style={[s.input, { flex: 1 }]}
                            />
                            <TextInput
                                value={it.qty}
                                onChangeText={(t) => updateItem(it.id, { qty: t })}
                                placeholder="ex. 1 pack"
                                placeholderTextColor={colors.border}
                                style={[s.input, { width: 120, marginLeft: 8 }]}
                            />
                            <TouchableOpacity style={s.removeItemBtn} onPress={() => removeItem(it.id)}>
                                <Text style={s.removeItemX}>X</Text>
                            </TouchableOpacity>
                        </View>
                    ))}
                    <TouchableOpacity onPress={addItem}>
                        <Text style={s.addMore}>+ Add more items</Text>
                    </TouchableOpacity>

                    {/* Estimated Price */}
                    <Text style={s.label}>Estimated Price</Text>
                    <TextInput
                        value={estPrice}
                        onChangeText={setEstPrice}
                        placeholder="Price of Purchase Items"
                        placeholderTextColor={colors.border}
                        keyboardType="numeric"
                        style={s.input}
                    />

                    {/* Web-only footer inside scroll */}
                    {isWeb && (
                        <>
                            <View style={{ marginTop: 10, marginBottom: 12 }}>
                                <Text style={s.subLabel}>Subtotal</Text>
                                <Text style={s.subNote}>Service fee</Text>
                            </View>
                            <TouchableOpacity style={s.primaryBtn} onPress={handleSubmit}>
                                <Text style={s.primaryBtnText}>Post Errand</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </ScrollView>

                {/* MOBILE full-bleed bottom bar (matches Home mobile nav) */}
                {!isWeb && (
                    <MobileConfirmBar label="Confirm Errand" onPress={handleSubmit} showSubtotal subtotalLabel="Subtotal" />
                )}
            </View>
        </Wrapper>
    );
}

/* ========================= Styles (original + new) ========================= */
const s = StyleSheet.create({
    webOverlay: {
        position: "fixed" as any,
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        backgroundColor: "rgba(0,0,0,0.40)", // grayish transparent
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 12,
        zIndex: 99999,
        ...(Platform.OS === "web" ? { backdropFilter: "saturate(120%)" } : {}),
    },
    webCard: {
        width: 430,
        maxWidth: 430,
        maxHeight: "90vh" as any,
        height: "90vh" as any,
        display: "flex",
        backgroundColor: colors.light, // card stays light
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: "hidden",
        ...(Platform.OS === "web" ? { boxShadow: "0px 10px 28px rgba(0,0,0,0.12)" } : {}),
    },
    cardBody: {
        padding: 16,
        flex: 1,
    },
    // must fill screen on mobile so absolute footer pins to true bottom
    mobileRoot: {
        flex: 1,
        backgroundColor: colors.light,
    },

    headerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 2,
        marginBottom: 12,
        paddingHorizontal: 4,
    },
    headerText: {
        fontSize: 18,
        fontWeight: "900",
        color: colors.text,
    },
    closeX: {
        fontSize: 18,
        color: colors.maroon,
        fontWeight: "700",
    },

    mobileHeader: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 14,
    },
    backBtn: {
        width: 34,
        height: 34,
        borderRadius: 8,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 6,
    },
    mobileHeaderTitle: {
        color: colors.text,
        fontSize: 22,
        fontWeight: "900",
    },
    mobileDivider: {
        height: 1,
        backgroundColor: colors.border,
        marginBottom: 8,
    },

    formAreaWeb: {
        paddingHorizontal: 4,
        paddingBottom: 16,
    },
    formAreaMobile: {
        paddingHorizontal: 16,
    },

    label: {
        color: colors.text,
        marginTop: 12,
        marginBottom: 6,
        fontWeight: "600",
    },
    labelFirst: {
        marginTop: 16,
    },
    input: {
        borderWidth: 1,
        borderColor: colors.maroon,
        backgroundColor: colors.white,
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 10,
        color: colors.text,
    },
    textArea: {
        minHeight: 110,
        textAlignVertical: "top",
    },

    selectRow: {
        position: "relative",
        justifyContent: "center",
        marginBottom: 0,
        zIndex: 100,
    },
    selectInput: {
        paddingRight: 28,
    },
    caretWrap: {
        position: "absolute",
        right: 10,
        top: 0,
        bottom: 0,
        justifyContent: "center",
        alignItems: "center",
    },

    sectionTitle: {
        color: colors.text,
        marginTop: 16,
        marginBottom: 6,
        fontWeight: "700",
        fontSize: 16,
    },
    itemsRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 8,
        marginTop: 4,
    },
    removeItemBtn: {
        marginLeft: 8,
        width: 28,
        height: 28,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: "#8B0000",
        alignItems: "center",
        justifyContent: "center",
    },
    removeItemX: {
        color: colors.maroon,
        fontWeight: "700",
    },
    addMore: {
        color: colors.text,
        marginTop: 8,
        marginBottom: 8,
    },

    // WEB inline dropdown
    dropdownPanel: {
        position: "absolute",
        left: 0,
        right: 0,
        top: "100%",
        marginTop: 6,
        backgroundColor: Platform.OS === "web" ? colors.light : colors.white,
        borderWidth: 1,
        borderColor: colors.maroon,
        borderRadius: 10,
        maxHeight: 220,
        overflow: "hidden",
        zIndex: 9999,
        ...(Platform.OS === "web" ? { boxShadow: "0px 4px 12px rgba(0,0,0,0.06)" } : {}),
        elevation: 6,
    },
    // NATIVE modal dropdown panel container
    modalBackdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "transparent",
    },
    modalRoot: {
        position: "absolute",
    },
    dropdownPanelNative: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.maroon,
        borderRadius: 10,
        overflow: "hidden",
        elevation: 8,
    },
    dropdownItem: {
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: colors.border,
        backgroundColor: Platform.OS === "web" ? "transparent" : colors.white,
    },
    dropdownItemText: {
        color: colors.text,
    },

    subLabel: {
        color: colors.text,
        fontWeight: "600",
    },
    subNote: {
        color: colors.text,
        opacity: 0.7,
        marginTop: 2,
    },

    // Buttons
    primaryBtn: {
        backgroundColor: "#8B0000",
        borderRadius: 10,
        paddingVertical: 14,
        alignItems: "center",
        paddingHorizontal: 18,
    },
    primaryBtnText: {
        color: colors.white,
        fontWeight: "800",
    },
    goBackButton: {
        backgroundColor: "white",
        borderWidth: 1,
        borderColor: "#8B0000",
        borderRadius: 10,
        paddingVertical: 12,
        paddingHorizontal: 16,
        alignItems: "center",
    },
    goBackText: {
        color: colors.maroon,
        fontWeight: "800",
    },

    // Summary visuals
    summaryCard: {
        backgroundColor: colors.white,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#8B0000",
        padding: 16,
    },
    summaryTitle: {
        fontSize: 18,
        fontWeight: "900",
        marginBottom: 12,
        color: "#8B0000",
    },
    summaryList: {
        gap: 4,
    },
    summaryLine: {
        color: colors.text,
    },
    summaryLabel: {
        fontWeight: "700",
        color: "#8B0000",
    },
    summaryBullet: {
        color: colors.text,
    },

    termsRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 16,
    },
    termsText: {
        marginLeft: 8,
        color: colors.text,
    },
    checkbox: {
        width: 16,
        height: 16,
        borderWidth: 1,
        borderColor: colors.maroon,
        borderRadius: 2,
        backgroundColor: colors.white,
        justifyContent: "center",
        alignItems: "center",
    },
    checkboxSelected: {
        backgroundColor: colors.maroon,
    },

    // Action rows (web)
    actionsRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingTop: 8,
        gap: 10,
    },
});

/* Terms styles */
const terms = StyleSheet.create({
    overlay: {
        position: "fixed" as any,
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        backgroundColor: "transparent",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 12,
        zIndex: 100000,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: colors.maroon,
        marginTop: 10,
        marginBottom: 6,
    },
    bodyText: {
        fontSize: 14,
        color: colors.text,
        lineHeight: 20,
    },
});
