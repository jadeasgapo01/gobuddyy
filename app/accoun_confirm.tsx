// app/accoun_confirm.tsx
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
    Alert,
    Image,
    Platform,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    useWindowDimensions,
} from 'react-native';
import { supabase } from '../lib/supabase';
import { useRegistration } from '../stores/registration';

const MAROON = '#8B0000';

// Map role -> home path (case/whitespace insensitive)
const getHomePathForRole = (raw?: string) => {
    const role = (raw ?? '').trim().toLowerCase();
    if (role === 'buddyrunner') return '/login';
    if (role === 'buddycaller') return '/login';
    return '/';
};

export default function AccountConfirm() {
    const router = useRouter();
    const { width: winW } = useWindowDimensions();
    const isWeb = Platform.OS === 'web' || winW >= 900;

    const { email: emailParam } = useLocalSearchParams<{ email?: string }>();

    const containerWidth = isWeb
        ? Math.min(Math.max(340, Math.floor(winW * 0.26)), 440)
        : '100%';

    const {
        role,
        firstName,
        middleName,
        lastName,
        studentId,
        course,
        phone,
        email, // from store
        idImageUri,
        clearAll,
    } = useRegistration();

    // Which email to show/use
    const emailToShow = email || String(emailParam || '');

    const [submitting, setSubmitting] = useState(false);

    // ---------- validation ----------
    const missing: string[] = useMemo(() => {
        const req = [
            ['First Name', firstName],
            ['Last Name', lastName],
            ['Student Errand Role', role],
            ['Student ID Number', studentId],
            ['Course', course],
            ['Phone Number', phone],
            ['Email Address', emailToShow],
        ];
        return req
            .filter(([, v]) => !String(v || '').trim())
            .map(([k]) => k as string);
    }, [firstName, lastName, role, studentId, course, phone, emailToShow]);

    const onEdit = () => router.back();

    const goHomeForRole = (r?: string) => {
        const path = getHomePathForRole(r);
        console.log('Routing to', path, 'for role:', r);
        router.replace(path);
    };

    const onRegister = async () => {
        if (submitting) return;

        if (missing.length) {
            Alert.alert('Missing info', `Please complete: ${missing.join(', ')}`);
            return;
        }

        try {
            setSubmitting(true);

            // must be signed in already (after /verify)
            const { data: auth, error: authErr } = await supabase.auth.getUser();
            if (authErr) throw authErr;

            const uid = auth.user?.id;
            if (!uid) {
                Alert.alert('Not signed in', 'Please verify your email first.');
                return;
            }

            // --- Upload ID image (optional). Do not block if this fails. ---
            let idImagePath: string | null = null;
            if (idImageUri) {
                try {
                    const file = await (await fetch(idImageUri)).blob();
                    const objectPath = `${uid}/id.jpg`;
                    const { data: up, error: upErr } = await supabase
                        .storage
                        .from('ids') // make sure a bucket named "ids" exists
                        .upload(objectPath, file, { upsert: true, contentType: 'image/jpeg' });

                    if (upErr) throw upErr;
                    idImagePath = up?.path ?? objectPath;
                } catch (uploadErr: any) {
                    console.warn('ID upload failed (continuing):', uploadErr?.message || uploadErr);
                    // Optional: Alert the user, but continue to save profile and route
                }
            }

            // --- Save profile (this must succeed) ---
            const { error: dbErr } = await supabase.from('users').upsert({
                id: uid, // FK to auth.users.id
                email: emailToShow,
                role,
                first_name: firstName,
                middle_name: middleName,
                last_name: lastName,
                student_id_number: studentId,
                course,
                phone,
                id_image_path: idImagePath,
            });

            if (dbErr) throw dbErr;

            clearAll();
            goHomeForRole(role);
        } catch (e: any) {
            console.error('Register error:', e);
            Alert.alert('Error', e?.message || 'Could not complete registration.');
        } finally {
            setSubmitting(false);
        }
    };

    // ---------- small field ----------
    function Field({
        label,
        value,
        compact,
    }: {
        label: string;
        value: string;
        compact?: boolean;
    }) {
        return (
            <View style={{ marginBottom: compact ? 6 : 8 }}>
                <View style={styles.inlineRow}>
                    <Text style={[styles.label, compact && styles.labelWeb]}>{label}:</Text>
                    <Text style={[styles.value, compact && styles.valueWeb]} numberOfLines={1}>
                        {value || '—'}
                    </Text>
                </View>
            </View>
        );
    }

    // ---------- layouts ----------
    const WebLayout = () => (
        <SafeAreaView style={[styles.page, styles.center]}>
            <View style={[styles.cardWeb, { width: containerWidth }]}>
                <View style={styles.headerRowWeb}>
                    <TouchableOpacity onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={16} color={MAROON} />
                    </TouchableOpacity>
                    <Text style={styles.headerWeb}>Account Confirmation</Text>
                </View>

                <Image
                    source={require('../assets/images/logo.png')}
                    style={styles.logoWeb}
                    resizeMode="contain"
                />
                <Text style={styles.subtitleWeb}>Student Information</Text>

                <View style={styles.editRow}>
                    <TouchableOpacity style={styles.editBtn} onPress={onEdit} activeOpacity={0.9}>
                        <Text style={styles.editTxt}>Edit</Text>
                    </TouchableOpacity>
                </View>

                <Field label="First Name" value={firstName} compact />
                <Field label="Middle Name" value={middleName} compact />
                <Field label="Last Name" value={lastName} compact />
                <Field label="Student Role" value={role} compact />
                <Field label="Student ID Number" value={studentId} compact />
                <Field label="Course" value={course} compact />
                <Field label="Phone Number" value={phone} compact />

                <Text style={[styles.label, styles.labelWeb, { marginTop: 4 }]}>ID Picture:</Text>
                <View style={styles.idBoxWeb}>
                    {idImageUri ? (
                        <Image source={{ uri: idImageUri }} style={styles.idImgWeb} />
                    ) : (
                        <View style={styles.idPlaceholderWeb} />
                    )}
                </View>

                <Field label="Email Address" value={emailToShow} compact />

                <TouchableOpacity
                    style={[styles.registerWeb, submitting && styles.registerDisabled]}
                    onPress={onRegister}
                    disabled={submitting}
                    activeOpacity={0.95}
                >
                    <Text style={styles.registerWebTxt}>
                        {submitting ? 'Saving…' : 'Register'}
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );

    const MobileLayout = () => (
        <SafeAreaView style={styles.page}>
            <View style={styles.mobContainer}>
                <View style={styles.headerRowMob}>
                    <TouchableOpacity onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={24} color={MAROON} />
                    </TouchableOpacity>
                    <Text style={styles.headerMob}>Account Confirmation</Text>
                </View>

                <Image
                    source={require('../assets/images/logo.png')}
                    style={styles.logoMob}
                    resizeMode="contain"
                />
                <Text style={styles.subtitleMob}>Student Information</Text>

                <View style={styles.editRow}>
                    <TouchableOpacity style={styles.editBtn} onPress={onEdit} activeOpacity={0.9}>
                        <Text style={styles.editTxt}>Edit</Text>
                    </TouchableOpacity>
                </View>

                <Field label="First Name" value={firstName} />
                <Field label="Middle Name" value={middleName} />
                <Field label="Last Name" value={lastName} />
                <Field label="Student Errand Role" value={role} />
                <Field label="Student ID Number" value={studentId} />
                <Field label="Course" value={course} />
                <Field label="Phone Number" value={phone} />

                <Text style={[styles.label, { marginTop: 6 }]}>ID Picture:</Text>
                <View style={styles.idBoxMob}>
                    {idImageUri ? (
                        <Image source={{ uri: idImageUri }} style={styles.idImgMob} />
                    ) : (
                        <View style={styles.idPlaceholderMob} />
                    )}
                </View>

                <Field label="Email Address" value={emailToShow} />

                <TouchableOpacity
                    style={[styles.registerMob, submitting && styles.registerDisabled]}
                    onPress={onRegister}
                    disabled={submitting}
                    activeOpacity={0.95}
                >
                    <Text style={styles.registerMobTxt}>
                        {submitting ? 'Saving…' : 'Register'}
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );

    return isWeb ? <WebLayout /> : <MobileLayout />;
}

// ---------- styles ----------
const styles = StyleSheet.create({
    page: {
        flex: 1,
        backgroundColor: '#fff',
        padding: 24,
    },
    center: {
        alignItems: 'center',
        justifyContent: 'center',
    },

    // Mobile wrapper
    mobContainer: {
        alignSelf: 'center',
        width: '92%',
        maxWidth: 340,
    },

    // Headers
    headerRowMob: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 14,
    },
    headerMob: { fontSize: 16, fontWeight: '600', color: MAROON },

    headerRowWeb: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 10,
    },
    headerWeb: { fontSize: 14, fontWeight: '600', color: MAROON },

    // Web card
    cardWeb: {
        width: 700,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E7B9B9',
        backgroundColor: '#fff',
        paddingVertical: 16,
        paddingHorizontal: 18,
    },

    // Logos / subtitles
    logoMob: {
        width: 80,
        height: 80,
        alignSelf: 'center',
        marginTop: 6,
        marginBottom: 10,
    },
    logoWeb: {
        width: 72,
        height: 72,
        alignSelf: 'center',
        marginTop: 6,
        marginBottom: 8,
    },
    subtitleMob: {
        textAlign: 'center',
        color: "#8B0000",
        marginBottom: 8,
        fontWeight: '600',
    },
    subtitleWeb: {
        textAlign: 'center',
        color: "#8B0000",
        marginBottom: 6,
        fontSize: 12,
        fontWeight: '600',
    },

    // Edit button
    editRow: { alignItems: 'flex-end', marginBottom: 6 },
    editBtn: {
        backgroundColor: "#8B0000",
        borderRadius: 6,
        paddingHorizontal: 14,
        paddingVertical: 6,
    },
    editTxt: { color: '#fff', fontWeight: '700', fontSize: 12 },

    // Inline field row
    inlineRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
    label: { color: MAROON, fontWeight: '700', fontSize: 12 },
    labelWeb: { fontSize: 12 },
    value: { color: '#3a3a3a', marginLeft: 6, fontSize: 12 },
    valueWeb: { fontSize: 11 },

    // ID blocks
    idBoxWeb: { marginTop: 2, marginBottom: 8, alignItems: 'flex-start' },
    idImgWeb: { width: 280, height: 120, borderRadius: 6, backgroundColor: '#eee' },
    idPlaceholderWeb: {
        width: 280,
        height: 120,
        borderRadius: 6,
        backgroundColor: '#e3e3e3',
        marginTop: 6,
    },

    idBoxMob: {
        marginTop: 4,
        marginBottom: 10,
        alignItems: 'center',
    },
    idImgMob: {
        width: 260,
        height: 150,
        borderRadius: 6,
        backgroundColor: '#eee',
    },
    idPlaceholderMob: {
        width: 260,
        height: 150,
        borderRadius: 6,
        backgroundColor: '#e3e3e3',
    },

    // Register buttons
    registerMob: {
        backgroundColor: MAROON,
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: 'center',
        marginTop: 10,
        alignSelf: 'center',
        width: 260,
    },
    registerMobTxt: { color: '#fff', fontWeight: '700' },

    registerWeb: {
        alignSelf: 'center',
        width: 260,
        backgroundColor: MAROON,
        borderRadius: 8,
        paddingVertical: 10,
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 15,
    },
    registerWebTxt: { color: '#fff', fontWeight: '700', fontSize: 13 },
    registerDisabled: { opacity: 0.6 },
});
