// TermsAndConditions.tsx
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
    Image,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
    onAgree?: () => void;   // optional; router fallback used if not provided
    onDecline?: () => void; // optional; router fallback used if not provided
    onClose?: () => void;   // used by mobile "X"
};

export default function TermsAndConditions({
    onAgree,
    onDecline,
    onClose,
}: Props) {
    const router = useRouter();
    const { width, height } = useWindowDimensions();
    const insets = useSafeAreaInsets();

    // Breakpoints (kept simple; tweak as desired)
    const isXS = width < 360;
    const isSM = width < 600;
    const isMD = width >= 600 && width < 900;
    const isLG = width >= 900;

    // Treat large screens as "web layout"; also keep Platform web
    const isWeb = Platform.OS === 'web' || isLG;

    const [ack, setAck] = useState(false);

    const sections = useMemo(
        () => [
            {
                title: '1. Protocol 1',
                body:
                    'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
            },
            {
                title: '2. Protocol 2',
                body:
                    'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
            },
            {
                title: '3. Protocol 3',
                body:
                    'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
            },
            {
                title: '4. Protocol 4',
                body:
                    'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
            },
        ],
        []
    );

    const handleAgree = () => {
        if (!ack) return;
        onAgree?.();
        router.replace('/register');
    };

    const handleDecline = () => {
        onDecline?.();
        router.replace('/');
    };

    // ========= Responsive style overrides (keeps original look) =========
    // WEB card responsive sizing
    const webCardStyle = useMemo(() => {
        // base width percentage + maxWidth tuned per breakpoint
        const maxW = isLG ? 820 : isMD ? 740 : 660;
        // card height scales with viewport; stays within reasonable bounds
        const cardH = Math.max(520, Math.min(Math.floor(height * 0.8), 720));
        return {
            width: isLG ? '72%' : '90%',
            maxWidth: maxW,
            height: cardH,
            paddingHorizontal: 28,
            paddingTop: 28,
            paddingBottom: 16,
        } as const;
    }, [isLG, isMD, height]);

    // WEB scrollable body height (inside the card)
    const webBodyStyle = useMemo(() => {
        // Leave room for title + ack + buttons; adapt to viewport/card height
        const maxBodyH = Math.max(320, Math.min(Math.floor(height * 0.5), 520));
        return {
            maxHeight: maxBodyH,
            paddingHorizontal: 16,
            paddingVertical: 14,
        } as const;
    }, [height]);

    // MOBILE card responsive sizing
    const mobileCardStyle = useMemo(() => {
        // Keep small margins on tiny phones; allow wider phones to grow a bit
        const horizontalMargin = isXS ? 12 : 16;
        const computedMaxWidth = Math.min(420, width - horizontalMargin * 2);
        // Use most of the available height while respecting safe areas
        const verticalPadding = 16; // matches styles.mobileCard paddingTop
        const maxH = Math.min(
            Math.max(560, Math.floor(height - (insets.top + insets.bottom) - 24)),
            720
        );
        return {
            width: '100%',
            maxWidth: computedMaxWidth,
            maxHeight: maxH,
            paddingHorizontal: 12,
            paddingTop: 16,
            paddingBottom: 0,
        } as const;
    }, [width, height, insets.top, insets.bottom, isXS]);

    // MOBILE header blank spacing adjusts with status/nav bars
    const headerBlankStyle = useMemo(() => {
        return {
            height: Math.max(16, Math.min(28, insets.top * 0.5 + 20)),
            width: '80%',
        } as const;
    }, [insets.top]);

    // Slight font tweaks on very small screens
    const headerTitleSize = isXS ? 14 : 15;

    return (
        <SafeAreaView
            style={[styles.page, isWeb ? styles.pageWeb : styles.pageMobile]}
            edges={['top', 'bottom']}
        >
            {/* Full-width header blank space outside the card (MOBILE ONLY) */}
            {!isWeb && <View style={[styles.headerBlank, headerBlankStyle]} />}

            {isWeb ? (
                // ======= WEB / DESKTOP =======
                <View style={[styles.webCard, webCardStyle]}>
                    <View style={styles.webTitleRow}>
                        <Image source={require('../assets/images/logo.png')} style={styles.logoSm} resizeMode="contain" />
                        <Text style={styles.title}>Terms and Conditions</Text>
                    </View>

                    <View style={[styles.webBody, webBodyStyle]}>
                        <ScrollView showsVerticalScrollIndicator contentContainerStyle={styles.bodyContent}>
                            {sections.map((s, idx) => (
                                <View key={idx} style={{ marginBottom: 18 }}>
                                    <Text style={styles.sectionTitleWeb}>{s.title}</Text>
                                    <Text style={styles.paragraphWeb}>{s.body}</Text>
                                </View>
                            ))}
                        </ScrollView>
                    </View>

                    <Pressable
                        onPress={() => setAck(!ack)}
                        style={({ pressed }) => [styles.ackRow, pressed && { opacity: 0.9 }, { marginTop: 10, marginBottom: 18 }]}
                        hitSlop={8}
                    >
                        <View style={[styles.checkbox, ack && styles.checkboxChecked]}>
                            {ack && <Ionicons name="checkmark" size={13} color="#fff" />}
                        </View>
                        <Text style={styles.ackTextWeb}>
                            I acknowledge that I have read and agree to <Text style={styles.linkStrong}>GoBuddy&apos;s Terms and Conditions.</Text>
                        </Text>
                    </Pressable>

                    <View style={styles.webBtnRow}>
                        <TouchableOpacity
                            disabled={!ack}
                            onPress={handleAgree}
                            style={[styles.btn, styles.btnAgree, !ack && styles.btnDisabled]}
                            activeOpacity={0.90}
                        >
                            <Text style={[styles.btnAgreeText, !ack && styles.btnDisabledText]}>Agree</Text>
                        </TouchableOpacity>

                        <TouchableOpacity onPress={handleDecline} style={[styles.btn, styles.btnOutline]} activeOpacity={0.90}>
                            <Text style={styles.btnOutlineText}>Decline</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            ) : (
                // ======= MOBILE (Android-focused; iOS shares same layout) =======
                <View style={[styles.mobileCard, mobileCardStyle]}>
                    {/* Header */}
                    <View style={styles.mobileHeader}>
                        <View style={styles.headerLeft}>
                            <Image source={require('../assets/images/logo.png')} style={styles.logoTiny} resizeMode="contain" />
                            <Text style={[styles.headerTitle, { fontSize: headerTitleSize }]}>Terms and Conditions</Text>
                        </View>
                        <TouchableOpacity onPress={onClose ?? handleDecline} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <Ionicons name="close" size={18} color="#8B0000" />
                        </TouchableOpacity>
                    </View>

                    {/* Scrollable CONTENT (Agree button lives here for BOTH platforms) */}
                    <ScrollView
                        showsVerticalScrollIndicator
                        keyboardShouldPersistTaps="handled"
                        contentContainerStyle={[
                            styles.mobileContent,
                            { paddingBottom: 24 + (insets.bottom || 0) }, // space above gesture bar/soft-nav
                        ]}
                    >
                        {sections.map((s, idx) => (
                            <View key={idx} style={{ marginBottom: 14 }}>
                                <Text style={styles.sectionTitleMobile}>{s.title}</Text>
                                <Text style={styles.paragraphMobile}>{s.body}</Text>
                            </View>
                        ))}

                        {/* Acknowledgement */}
                        <Pressable
                            onPress={() => setAck(!ack)}
                            style={({ pressed }) => [styles.ackRow, pressed && { opacity: 0.9 }, { marginTop: 8, paddingVertical: 6 }]}
                            hitSlop={8}
                        >
                            <View style={[styles.checkbox, ack && styles.checkboxChecked]}>
                                {ack && <Ionicons name="checkmark" size={14} color="#fff" />}
                            </View>
                            <Text style={styles.ackTextMobile}>
                                I acknowledge that I have read and agree to <Text style={styles.linkStrong}>GoBuddy&apos;s Terms and Conditions.</Text>
                            </Text>
                        </Pressable>

                        {/* Primary action (inside scroll on BOTH platforms) */}
                        <TouchableOpacity
                            disabled={!ack}
                            onPress={handleAgree}
                            style={[styles.btnMobilePrimary, !ack && styles.btnDisabled, { marginTop: 12 }]}
                            activeOpacity={0.85}
                        >
                            <Text style={[styles.btnMobilePrimaryText, !ack && styles.btnDisabledText]}>Agree</Text>
                        </TouchableOpacity>
                    </ScrollView>
                </View>
            )}
        </SafeAreaView>
    );
}

const MAROON = '#8B0000';

const styles = StyleSheet.create({
    page: { flex: 1, backgroundColor: '#fff', alignItems: 'center' },

    // WEB centered vertically
    pageWeb: { justifyContent: 'center', paddingVertical: 0 },

    // MOBILE
    pageMobile: { justifyContent: 'flex-start' },

    // mobile-only header blank space
    headerBlank: { width: '80%', backgroundColor: '#fff' },

    // ===== Web card =====
    webCard: {
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E9D5D5',
        backgroundColor: '#fff',
    },
    webTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        marginBottom: 8,
    },
    title: { fontSize: 18, fontWeight: '800', color: MAROON },
    webBody: {
        borderWidth: 1,
        borderColor: '#E9D5D5',
        borderRadius: 8,
        marginTop: 8,
    },
    bodyContent: { paddingBottom: 6 },
    webBtnRow: { flexDirection: 'row', justifyContent: 'space-evenly', marginTop: 14 },
    sectionTitleWeb: {
        fontSize: 16,
        fontWeight: '700',
        color: '#512B2B',
        marginBottom: 6,
        marginTop: 6,
    },
    paragraphWeb: {
        fontSize: 14,
        lineHeight: 22,
        color: '#2B2B2B',
        textAlign: 'justify',
        paddingLeft: 10,
        paddingRight: 12,
    },

    // ===== Mobile card =====
    mobileCard: {
        height: '100%',
        alignSelf: 'center',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E9D5D5',
        backgroundColor: '#fff',
        overflow: 'hidden',
    },
    mobileHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomColor: '#E9D5D5',
        borderBottomWidth: 1,
        paddingBottom: 8,
        marginBottom: 8,
        justifyContent: 'space-between',
    },
    headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    headerTitle: { fontSize: 15, fontWeight: '700', color: MAROON, marginTop: 20, marginBottom: 16, marginLeft: 6 },
    mobileContent: { paddingLeft: 12, paddingRight: 12 },

    sectionTitleMobile: {
        fontSize: 16,
        fontWeight: '700',
        color: '#512B2B',
        marginBottom: 6,
        marginTop: 6,
    },
    paragraphMobile: { fontSize: 14, lineHeight: 22, color: '#2B2B2B', textAlign: 'justify' },

    // ===== Shared pieces =====
    ackRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
    checkbox: {
        width: 18,
        height: 18,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: MAROON,
        marginRight: 8,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
    },
    checkboxChecked: { backgroundColor: MAROON },
    ackTextWeb: { fontSize: 14.5, color: '#333', flex: 1 },
    ackTextMobile: { fontSize: 13, color: '#333', flex: 1 },
    linkStrong: { color: MAROON, fontWeight: '700' },

    // Web buttons
    btn: { minWidth: 130, paddingVertical: 10, borderRadius: 8, alignItems: 'center', marginBottom: 20 },
    btnAgree: { backgroundColor: '#EAF6EA', borderWidth: 1, borderColor: '#B7E0B7' },
    btnAgreeText: { color: '#2C7A2C', fontWeight: '700' },
    btnOutline: { backgroundColor: '#fff', borderWidth: 1, borderColor: MAROON },
    btnOutlineText: { color: MAROON, fontWeight: '700' },

    // Disabled
    btnDisabled: { opacity: 0.6 },
    btnDisabledText: { color: '#777' },

    // Mobile primary button (inside ScrollView for BOTH platforms)
    btnMobilePrimary: {
        marginTop: 0,
        backgroundColor: MAROON,
        borderRadius: 8,
        paddingVertical: 10,
        alignItems: 'center',
    },
    btnMobilePrimaryText: { color: '#fff', fontWeight: '700' },

    // Logos
    logoSm: { width: 28, height: 28 },
    logoTiny: { width: 30, height: 30 },
});
