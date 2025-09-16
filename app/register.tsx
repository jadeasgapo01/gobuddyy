// app/register.tsx
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
    Image,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    useWindowDimensions,
    View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRegistration } from '../stores/registration';

const MAROON = '#8B0000';
const FIELD_RADIUS = 8;

type Option = { label: string; value: string };

function CustomSelect({
    placeholder,
    value,
    onChange,
    options,
    heightStyle,
}: {
    placeholder: string;
    value: string | null;
    onChange: (v: string) => void;
    options: Option[];
    heightStyle: any;
}) {
    const [open, setOpen] = useState(false);

    return (
        <View
            style={[
                styles.selectBlock,
                open && { zIndex: 30 },
                Platform.OS === 'android' && open ? { elevation: 30 } : null,
            ]}
        >
            <Pressable
                onPress={() => setOpen((o) => !o)}
                style={[styles.selectWrapper, heightStyle]}
                android_ripple={{ color: '#eee' }}
            >
                <Text
                    style={[styles.selectText, !value && { color: '#8a8a8a' }]}
                    numberOfLines={1}
                >
                    {value ? options.find((o) => o.value === value)?.label : placeholder}
                </Text>

                <Ionicons
                    name={open ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color="#505050"
                    style={styles.selectIcon}
                />
            </Pressable>

            {open && (
                <View style={[styles.menuInline, Platform.OS === 'android' ? { elevation: 16 } : null]}>
                    {options.map((opt) => {
                        const selected = value === opt.value;
                        return (
                            <Pressable
                                key={opt.value}
                                onPress={() => {
                                    onChange(opt.value);
                                    setOpen(false);
                                }}
                                style={({ pressed }) => [
                                    styles.menuItem,
                                    selected && styles.menuItemSelected,
                                    pressed && styles.menuItemPressed,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.menuItemText,
                                        selected && styles.menuItemTextSelected,
                                    ]}
                                    numberOfLines={1}
                                >
                                    {opt.label}
                                </Text>
                            </Pressable>
                        );
                    })}
                </View>
            )}
        </View>
    );
}

export default function RegisterScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { width: winW, height: winH } = useWindowDimensions();

    // breakpoints
    const isXS = winW < 360;
    const isSM = winW < 600;
    const isMD = winW >= 600 && winW < 900;
    const isLG = winW >= 900;
    const isWeb = Platform.OS === 'web' || isLG;

    const setFromRegister = useRegistration((s) => s.setFromRegister);

    // web card width (responsive clamp)
    const containerWidth = useMemo(() => {
        if (!isWeb) return '100%';
        const pct = isLG ? 0.28 : isMD ? 0.34 : 0.38;
        const computed = Math.floor(winW * pct);
        return Math.min(Math.max(320, computed), 460);
    }, [isWeb, isLG, isMD, winW]);

    // mobile form max width + tiny inner pad (narrower so inputs don’t hug edges)
    const mobileWrapStyle = useMemo(() => {
        const sidePad = 18;
        const clamp = 408;
        const maxWidth = Math.min(clamp, winW - sidePad * 2);
        return { maxWidth, paddingHorizontal: 6, alignSelf: 'center' } as const;
    }, [winW]);

    // logos
    const logoSize = useMemo(() => {
        const w = isSM ? 84 : 96;
        return { width: w, height: w };
    }, [isSM]);
    const logoWebSize = useMemo(() => {
        const w = isLG ? 52 : 44;
        return { width: w, height: w };
    }, [isLG]);

    // dropdown data
    const roleItems: Option[] = useMemo(
        () => [
            { label: 'BuddyRunner', value: 'BuddyRunner' },
            { label: 'BuddyCaller', value: 'BuddyCaller' },
        ],
        []
    );
    const courseItems: Option[] = useMemo(
        () => [
            { label: 'CCE', value: 'CCE' },
            { label: 'CEE', value: 'CEE' },
            { label: 'BSBA', value: 'BSBA' },
        ],
        []
    );

    // fields
    const [role, setRole] = useState<string | null>(null);
    const [course, setCourse] = useState<string | null>(null);

    const [first_name, setFirstName] = useState('');
    const [middle_name, setMiddleName] = useState('');
    const [last_name, setLastName] = useState('');
    const [student_id, setStudentId] = useState('');
    const [phone, setPhone] = useState('');
    const [message, setMessage] = useState('');

    // commissions
    const [offeredCommission, setOfferedCommission] = useState(false);
    const [photoEditing, setPhotoEditing] = useState(false);
    const [videography, setVideography] = useState(false);
    const [logos, setLogos] = useState(false);
    const [videoEditing, setVideoEditing] = useState(false);
    const [photography, setPhotography] = useState(false);
    const [posters, setPosters] = useState(false);

    // errands
    const [errands, setErrands] = useState(false);

    React.useEffect(() => {
        if (role !== 'BuddyRunner') {
            setOfferedCommission(false);
            setPhotoEditing(false);
            setVideography(false);
            setLogos(false);
            setVideoEditing(false);
            setPhotography(false);
            setPosters(false);
            setErrands(false);
        }
    }, [role]);

    React.useEffect(() => {
        if (!offeredCommission) {
            setPhotoEditing(false);
            setVideography(false);
            setLogos(false);
            setVideoEditing(false);
            setPhotography(false);
            setPosters(false);
        }
    }, [offeredCommission]);

    const commissionList = useMemo(
        () => [
            { label: 'Photo Editing', value: photoEditing, set: setPhotoEditing },
            { label: 'Videography', value: videography, set: setVideography },
            { label: 'Logos', value: logos, set: setLogos },
            { label: 'Video Editing', value: videoEditing, set: setVideoEditing },
            { label: 'Photography', value: photography, set: setPhotography },
            { label: 'Posters', value: posters, set: setPosters },
        ],
        [photoEditing, videography, logos, videoEditing, photography, posters]
    );

    const handleNext = () => {
        if (!role || !first_name || !last_name || !student_id || !course || !phone) {
            setMessage('Please fill in all required fields');
            return;
        }

        setFromRegister({
            role: role!,
            firstName: first_name,
            middleName: middle_name,
            lastName: last_name,
            studentId: student_id,
            course: course!,
            phone,
        });

        const commissionSkills: string[] = [];
        if (photoEditing) commissionSkills.push('photo_editing');
        if (videography) commissionSkills.push('videography');
        if (logos) commissionSkills.push('logos');
        if (videoEditing) commissionSkills.push('video_editing');
        if (photography) commissionSkills.push('photography');
        if (posters) commissionSkills.push('posters');

        if (role === 'BuddyRunner') {
            const offers_commissions = offeredCommission && commissionSkills.length > 0;
            const offers_errands = errands;
            if (!offers_commissions && !offers_errands) {
                setMessage('For BuddyRunner, select at least one commission (with a skill) or Errands.');
                return;
            }
        }

        setMessage('');

        router.push({
            pathname: '/id',
            params: {
                role,
                first_name,
                middle_name,
                last_name,
                student_id,
                course,
                phone,
                offeredCommission: String(offeredCommission),
                errands: String(errands),
                commissionSkills: JSON.stringify(commissionSkills),
            },
        });
    };

    const renderFields = () => (
        <>
            <Text style={styles.label}>Select your role:</Text>
            <CustomSelect
                placeholder="GoBuddy Role"
                value={role}
                onChange={(v) => setRole(v)}
                options={roleItems}
                heightStyle={isWeb ? styles.webFieldHeight : styles.mobileFieldHeight}
            />

            {role === 'BuddyRunner' && (
                <View style={styles.commissionSection}>
                    <View style={styles.checkRow}>
                        <TouchableOpacity
                            onPress={() => setOfferedCommission(!offeredCommission)}
                            style={[styles.checkbox, offeredCommission && styles.checkboxChecked]}
                            activeOpacity={0.85}
                        >
                            {offeredCommission && <Ionicons name="checkmark" size={12} color="#fff" />}
                        </TouchableOpacity>
                        <Text style={[styles.checkboxLabel, styles.boldLabel]}>Commissions</Text>
                    </View>

                    {offeredCommission &&
                        (isWeb ? (
                            <View style={[styles.checkboxGrid, styles.gridWeb]}>
                                {commissionList.map((c, i) => (
                                    <TouchableOpacity
                                        key={i}
                                        onPress={() => c.set(!c.value)}
                                        style={[styles.checkRow, styles.checkRowWeb]}
                                        activeOpacity={0.85}
                                    >
                                        <View style={[styles.checkbox, c.value && styles.checkboxChecked]}>
                                            {c.value && <Ionicons name="checkmark" size={12} color="#fff" />}
                                        </View>
                                        <Text style={styles.checkboxLabel}>{c.label}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        ) : (
                            <View style={styles.columnsWrap}>
                                <View style={styles.column}>
                                    {commissionList
                                        .filter((_, idx) => idx % 2 === 0)
                                        .map((c, i) => (
                                            <TouchableOpacity
                                                key={`L-${i}`}
                                                onPress={() => c.set(!c.value)}
                                                style={[styles.checkRow, styles.checkRowMobileCol]}
                                                activeOpacity={0.85}
                                            >
                                                <View style={[styles.checkbox, c.value && styles.checkboxChecked]}>
                                                    {c.value && <Ionicons name="checkmark" size={14} color="#fff" />}
                                                </View>
                                                <Text style={styles.checkboxLabel}>{c.label}</Text>
                                            </TouchableOpacity>
                                        ))}
                                </View>
                                <View style={styles.column}>
                                    {commissionList
                                        .filter((_, idx) => idx % 2 === 1)
                                        .map((c, i) => (
                                            <TouchableOpacity
                                                key={`R-${i}`}
                                                onPress={() => c.set(!c.value)}
                                                style={[styles.checkRow, styles.checkRowMobileCol]}
                                                activeOpacity={0.85}
                                            >
                                                <View style={[styles.checkbox, c.value && styles.checkboxChecked]}>
                                                    {c.value && <Ionicons name="checkmark" size={14} color="#fff" />}
                                                </View>
                                                <Text style={styles.checkboxLabel}>{c.label}</Text>
                                            </TouchableOpacity>
                                        ))}
                                </View>
                            </View>
                        ))}

                    <View style={[styles.checkRow, styles.errandWrap]}>
                        <TouchableOpacity
                            onPress={() => setErrands(!errands)}
                            style={[styles.checkbox, errands && styles.checkboxChecked]}
                            activeOpacity={0.85}
                        >
                            {errands && <Ionicons name="checkmark" size={12} color="#fff" />}
                        </TouchableOpacity>
                        <Text style={[styles.checkboxLabel, styles.boldLabel]}>Errands</Text>
                    </View>
                </View>
            )}

            <Text style={styles.label}>First Name:</Text>
            <TextInput
                style={[styles.input, isWeb ? styles.webFieldHeight : styles.mobileFieldHeight]}
                value={first_name}
                onChangeText={setFirstName}
                placeholder="Enter your first name"
            />

            <Text style={styles.label}>Middle Name:</Text>
            <TextInput
                style={[styles.input, isWeb ? styles.webFieldHeight : styles.mobileFieldHeight]}
                value={middle_name}
                onChangeText={setMiddleName}
                placeholder="Enter your middle name"
            />

            <Text style={styles.label}>Last Name:</Text>
            <TextInput
                style={[styles.input, isWeb ? styles.webFieldHeight : styles.mobileFieldHeight]}
                value={last_name}
                onChangeText={setLastName}
                placeholder="Enter your last name"
            />

            <Text style={styles.label}>Student ID Number:</Text>
            <TextInput
                style={[styles.input, isWeb ? styles.webFieldHeight : styles.mobileFieldHeight]}
                value={student_id}
                onChangeText={setStudentId}
                placeholder="Enter your student id number"
                keyboardType="number-pad"
            />

            <Text style={styles.label}>Course:</Text>
            <CustomSelect
                placeholder="UM Course"
                value={course}
                onChange={(v) => setCourse(v)}
                options={courseItems}
                heightStyle={isWeb ? styles.webFieldHeight : styles.mobileFieldHeight}
            />

            <Text style={styles.label}>Phone number:</Text>
            <View
                style={[
                    styles.phoneInputContainer,
                    isWeb ? styles.webFieldHeight : styles.mobileFieldHeight,
                ]}
            >
                <View style={styles.countryCodeContainer}>
                    <Text style={styles.flag}>🇵🇭</Text>
                    <Text style={styles.countryCode}>+63</Text>
                </View>
                <TextInput
                    style={styles.phoneInput}
                    value={phone}
                    onChangeText={setPhone}
                    placeholder="Enter your phone number"
                    keyboardType="phone-pad"
                />
            </View>

            <TouchableOpacity style={styles.registerBtn} onPress={handleNext}>
                <Text style={styles.registerText}>Next</Text>
            </TouchableOpacity>
        </>
    );

    return (
        // ⬇️ Safe margins are here and DO NOT SCROLL
        <SafeAreaView
            edges={Platform.OS === 'web' ? [] : ['top', 'bottom']}
            style={styles.safeArea}
        >
            <StatusBar barStyle="dark-content" />
            <KeyboardAvoidingView
                style={styles.keyboardAvoid}
                behavior="padding"
                keyboardVerticalOffset={0}
            >
                <ScrollView
                    style={{ width: '100%' }}
                    contentContainerStyle={[
                        styles.scrollContent,
                        isWeb ? styles.scrollWeb : styles.scrollMobile, // no top/bottom padding here
                    ]}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {isWeb ? (
                        <View
                            style={[
                                styles.webCard,
                                { width: containerWidth, maxHeight: Math.min(760, Math.max(520, Math.floor(winH * 0.9))) },
                            ]}
                        >
                            <View style={styles.headerRow}>
                                <TouchableOpacity onPress={() => router.back()}>
                                    <Ionicons name="arrow-back" size={16} color={MAROON} />
                                </TouchableOpacity>
                                <Text style={styles.header}>  Create Account</Text>
                            </View>

                            <Image
                                source={require('../assets/images/logo.png')}
                                style={[styles.logoWeb, logoWebSize]}
                                resizeMode="contain"
                            />

                            {message ? (
                                <View style={styles.infoBanner}>
                                    <Text style={styles.infoText}>ℹ️ {message}</Text>
                                </View>
                            ) : null}

                            {renderFields()}
                        </View>
                    ) : (
                        <View style={[styles.mobileWrap, mobileWrapStyle]}>
                            <View style={styles.headerRow}>
                                <TouchableOpacity onPress={() => router.back()}>
                                    <Ionicons name="arrow-back" size={22} color={MAROON} />
                                </TouchableOpacity>
                                <Text style={styles.header}>  Create Account</Text>
                            </View>

                            <Image
                                source={require('../assets/images/logo.png')}
                                style={[styles.logo, logoSize]}
                                resizeMode="contain"
                            />

                            {message ? (
                                <View style={styles.infoBanner}>
                                    <Text style={styles.infoText}>ℹ️ {message}</Text>
                                </View>
                            ) : null}

                            {renderFields()}
                        </View>
                    )}
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#fff' },
    keyboardAvoid: { flex: 1 },

    scrollContent: { flexGrow: 1, alignItems: 'center', paddingVertical: 12 },
    scrollWeb: { justifyContent: 'center', paddingHorizontal: 6 },
    // only horizontal padding; top/bottom are handled by SafeAreaView so they don't scroll
    scrollMobile: { justifyContent: 'flex-start', paddingHorizontal: 16 },

    // Web card
    webCard: {
        backgroundColor: '#fff',
        borderRadius: FIELD_RADIUS,
        borderWidth: 1,
        borderColor: MAROON,
        padding: 14,
        marginHorizontal: 6,
    },

    // Mobile container
    mobileWrap: { width: '100%' },

    headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
    header: { fontSize: 15, fontWeight: '700', color: MAROON, marginLeft: 6 },

    // logos
    logo: { alignSelf: 'center', marginVertical: 12 },
    logoWeb: { alignSelf: 'center', marginVertical: 6 },

    // banners
    infoBanner: {
        backgroundColor: '#e7f3fe',
        borderLeftWidth: 3,
        borderLeftColor: '#2196F3',
        padding: 6,
        marginBottom: 8,
        borderRadius: 6,
    },
    infoText: { color: '#0b5394', fontSize: 12, fontWeight: '600' },

    // labels
    label: { fontWeight: '700', color: MAROON, marginTop: 6, marginBottom: 4, fontSize: 12 },

    // inputs
    input: {
        borderWidth: 1,
        borderColor: MAROON,
        borderRadius: FIELD_RADIUS,
        paddingHorizontal: 10,
        fontSize: 13,
        color: '#000',
        marginBottom: 8,
        width: '100%',
        backgroundColor: '#fff',
    },

    // Custom select
    selectBlock: { width: '100%', marginBottom: 8 },
    selectWrapper: {
        borderWidth: 1,
        borderColor: MAROON,
        borderRadius: FIELD_RADIUS,
        backgroundColor: '#fff',
        paddingHorizontal: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    selectText: { fontSize: 13, color: '#000', flex: 1, paddingRight: 12 },
    selectIcon: { marginLeft: 8 },

    // Menu
    menuInline: {
        alignSelf: 'stretch',
        borderWidth: 1,
        borderColor: MAROON,
        borderTopWidth: 0,
        borderBottomLeftRadius: FIELD_RADIUS,
        borderBottomRightRadius: FIELD_RADIUS,
        backgroundColor: '#fff',
        overflow: 'hidden',
    },
    menuItem: { paddingVertical: 10, paddingHorizontal: 12 },
    menuItemPressed: { backgroundColor: '#f2f2f2' },
    menuItemSelected: { backgroundColor: '#f7ecec' },
    menuItemText: { fontSize: 13, color: '#1f1f1f' },
    menuItemTextSelected: { color: MAROON, fontWeight: '700' },

    webFieldHeight: { height: 30, paddingVertical: 0 },
    mobileFieldHeight: { height: 48, paddingVertical: 0 },

    phoneInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: MAROON,
        borderRadius: FIELD_RADIUS,
        marginBottom: 8,
        backgroundColor: '#fff',
    },
    countryCodeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        height: '100%',
        borderRightWidth: 1,
        borderRightColor: MAROON,
        backgroundColor: '#f8f8f8',
        borderTopLeftRadius: FIELD_RADIUS,
        borderBottomLeftRadius: FIELD_RADIUS,
    },
    flag: { fontSize: 18, marginRight: 6 },
    countryCode: { fontSize: 12, color: MAROON, fontWeight: '700' },
    phoneInput: { flex: 1, paddingHorizontal: 10, fontSize: 13, color: '#000' },

    // commissions & errands
    commissionSection: { marginBottom: 2, marginTop: 6 },
    checkboxGrid: { flexDirection: 'row', flexWrap: 'wrap' },
    gridWeb: { gap: 6 },
    checkRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
    checkRowWeb: { width: '48%', marginBottom: 6 },

    columnsWrap: { flexDirection: 'row', justifyContent: 'space-between' },
    column: { width: '48%' },
    checkRowMobileCol: { width: '100%', marginBottom: 8 },

    checkbox: {
        width: 16,
        height: 16,
        borderWidth: 2,
        borderColor: MAROON,
        borderRadius: 4,
        marginRight: 8,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
    },
    checkboxChecked: { backgroundColor: MAROON },
    checkboxLabel: { fontSize: 12, color: '#000', flexShrink: 1 },
    boldLabel: { fontWeight: '700', color: MAROON, fontSize: 13 },

    errandWrap: { marginTop: 6 },

    registerBtn: {
        backgroundColor: MAROON,
        paddingVertical: 10,
        borderRadius: FIELD_RADIUS,
        alignItems: 'center',
        marginTop: 10,
    },
    registerText: { color: '#fff', fontSize: 14, fontWeight: '700' },
});
