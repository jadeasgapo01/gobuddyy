// app/register_email.tsx
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
    Image,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';
import { useRegistration } from '../stores/registration';

const MAROON = '#8B0000';

export default function RegisterEmailScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { width: winW } = useWindowDimensions();

    // Breakpoints / platform
    const isMD = winW >= 600 && winW < 900;
    const isLG = winW >= 900;
    const isWeb = Platform.OS === 'web' || isLG;

    // Responsive web card width
    const webCardWidth = useMemo(() => {
        if (!isWeb) return '100%';
        const pct = isLG ? 0.30 : isMD ? 0.36 : 0.42;
        const computed = Math.floor(winW * pct);
        return Math.min(Math.max(320, computed), 560);
    }, [isWeb, isLG, isMD, winW]);

    // Mobile container clamp so inputs don’t hug edges
    const mobileWrapStyle = useMemo(() => {
        const sideMargin = 18;
        const clamp = 408;
        const maxWidth = Math.min(clamp, winW - sideMargin * 2);
        return { maxWidth, alignSelf: 'center', width: '100%', paddingHorizontal: 6 } as const;
    }, [winW]);

    const setFromRegisterTwo = useRegistration((s) => s.setFromRegisterTwo);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showDomainAlert, setShowDomainAlert] = useState(false);

    const umPattern = useMemo(() => /^[a-zA-Z0-9._%+-]+@umindanao\.edu\.ph$/, []);

    const showError = (message: string) => {
        setError(message);
        setTimeout(() => setError(''), 5000);
    };

    const validateDomainAndSetBanner = (value: string) => {
        const trimmed = value.trim();
        if (trimmed.length === 0) {
            setShowDomainAlert(false);
            return false;
        }
        const invalid = !umPattern.test(trimmed);
        setShowDomainAlert(invalid);
        return !invalid;
    };

    const handleNext = async () => {
        if (isLoading) return;

        const trimmedEmail = email.trim();
        if (!trimmedEmail || !password || !confirmPassword) {
            showError('Please complete all required fields.');
            return;
        }

        setFromRegisterTwo({ email: trimmedEmail, password, confirmPassword });

        if (!validateDomainAndSetBanner(trimmedEmail)) return;
        if (password !== confirmPassword) {
            showError('Passwords do not match.');
            return;
        }

        setIsLoading(true);
        try {
            const { error: otpErr } = await supabase.auth.signInWithOtp({
                email: trimmedEmail,
                options: { shouldCreateUser: true },
            });

            if (otpErr) {
                console.warn('[OTP send failed]', otpErr);
                showError(otpErr.message || 'Could not send verification code.');
                return;
            }

            router.push({
                pathname: '/verify',
                params: { email: trimmedEmail, password, flow: 'email-otp' },
            });
        } catch (e: any) {
            console.warn('[OTP send unexpected error]', e);
            showError('Unexpected error. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    // ================== WEB / DESKTOP ==================
    if (isWeb) {
        return (
            <SafeAreaView edges={[] as any} style={styles.pageWeb}>
                <View style={[styles.cardWeb, { width: webCardWidth }]}>
                    <View style={styles.headerRowWeb}>
                        <TouchableOpacity onPress={() => router.back()}>
                            <Ionicons name="arrow-back" size={18} color={MAROON} />
                        </TouchableOpacity>
                        <Text style={styles.headerWeb}>Create Account</Text>
                    </View>

                    <View style={[styles.webContent, { maxWidth: Math.min(460, Number(webCardWidth) - 60) }]}>
                        <Image source={require('../assets/images/logo.png')} style={styles.logoWeb} />

                        {showDomainAlert && (
                            <View style={styles.infoBanner}>
                                <Text style={styles.infoText}>
                                    <Text style={{ fontSize: 14 }}>⚠️ </Text>
                                    Only umindanao email can be accepted!
                                </Text>
                            </View>
                        )}

                        {error ? (
                            <View style={styles.errorBanner}>
                                <Text style={styles.errorText}> ⚠️  {error}</Text>
                            </View>
                        ) : null}

                        <Text style={styles.labelWeb}>Email address:</Text>
                        <TextInput
                            style={[styles.inputWeb, showDomainAlert && { borderColor: '#c0392b' }]}
                            placeholder="Enter your email address"
                            placeholderTextColor="#000"
                            value={email}
                            onChangeText={(t) => {
                                setEmail(t);
                                if (showDomainAlert) setShowDomainAlert(false);
                            }}
                            onBlur={() => validateDomainAndSetBanner(email)}
                            autoCapitalize="none"
                            autoCorrect={false}
                            keyboardType="email-address"
                        />

                        <Text style={styles.labelWeb}>Password:</Text>
                        <View style={styles.passwordWrap}>
                            <TextInput
                                style={styles.inputWebPassword}
                                placeholder="Enter your password"
                                placeholderTextColor="#000"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                                keyboardType="default"
                                autoCapitalize="none"
                                autoCorrect={false}
                                autoComplete="new-password"
                                textContentType="password"
                            />
                            <TouchableOpacity style={styles.eyeIcon} onPress={() => setShowPassword((s) => !s)} activeOpacity={0.7}>
                                <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={16} color={MAROON} />
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.labelWeb}>Confirm Password:</Text>
                        <View style={styles.passwordWrap}>
                            <TextInput
                                style={styles.inputWebPassword}
                                placeholder="Enter your confirm password"
                                placeholderTextColor="#000"
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                secureTextEntry={!showConfirmPassword}
                                keyboardType="default"
                                autoCapitalize="none"
                                autoCorrect={false}
                                autoComplete="new-password"
                                textContentType="password"
                            />
                            <TouchableOpacity style={styles.eyeIcon} onPress={() => setShowConfirmPassword((s) => !s)} activeOpacity={0.7}>
                                <Ionicons name={showConfirmPassword ? 'eye-off' : 'eye'} size={16} color={MAROON} />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={[styles.nextBtnWeb, isLoading && styles.nextBtnDisabled]}
                            onPress={handleNext}
                            disabled={isLoading}
                            activeOpacity={0.9}
                        >
                            <Text style={styles.nextBtnWebText}>{isLoading ? 'Sending code...' : 'Next'}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </SafeAreaView>
        );
    }

    // ================== MOBILE (Android look) ==================
    return (
        // Safe margins live here and DO NOT SCROLL
        <SafeAreaView
            edges={['top', 'bottom']}
            style={[
                styles.pageMobile,
                {
                    paddingTop: Math.max(insets.top, 12),
                    paddingBottom: Math.max(insets.bottom, 16),
                },
            ]}
        >
            <StatusBar barStyle="dark-content" />
            <ScrollView
                style={{ flex: 1, width: '100%' }}
                contentContainerStyle={[styles.scrollMobile]}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                <View style={[styles.mobileWrap, mobileWrapStyle]}>
                    <View style={styles.headerRowMobile}>
                        <TouchableOpacity onPress={() => router.back()}>
                            <Ionicons name="arrow-back" size={20} color={MAROON} />
                        </TouchableOpacity>
                        <Text style={styles.headerMobile}>Create Account</Text>
                    </View>

                    <View style={[styles.bodyMobile]}>
                        <Image source={require('../assets/images/logo.png')} style={styles.logoMobile} />

                        {showDomainAlert && (
                            <View style={styles.infoBanners}>
                                <Text style={styles.infoTexts}>
                                    <Text style={{ fontSize: 16 }}>⚠️ </Text>
                                    Only umindanao email can be accepted!
                                </Text>
                            </View>
                        )}

                        {error ? (
                            <View style={styles.errorBanners}>
                                <Text style={styles.errorTexts}>⚠️  {error}</Text>
                            </View>
                        ) : null}

                        <Text style={styles.labelMob}>Email address:</Text>
                        <TextInput
                            style={[styles.inputMob, showDomainAlert && { borderColor: '#c0392b' }]}
                            placeholder="Enter your email address"
                            placeholderTextColor="#000"
                            value={email}
                            onChangeText={(t) => {
                                setEmail(t);
                                if (showDomainAlert) setShowDomainAlert(false);
                            }}
                            onBlur={() => validateDomainAndSetBanner(email)}
                            autoCapitalize="none"
                            autoCorrect={false}
                            keyboardType="email-address"
                        />

                        <Text style={styles.labelMob}>Password:</Text>
                        <View style={styles.passwordWrap}>
                            <TextInput
                                style={styles.inputMobPassword}
                                placeholder="Enter your password"
                                placeholderTextColor="#000"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                                keyboardType="default"
                                autoCapitalize="none"
                                autoCorrect={false}
                                autoComplete="new-password"
                                textContentType="password"
                            />
                            <TouchableOpacity style={styles.eyeIcon} onPress={() => setShowPassword((s) => !s)}>
                                <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={18} color={MAROON} />
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.labelMob}>Confirm Password:</Text>
                        <View style={styles.passwordWrap}>
                            <TextInput
                                style={styles.inputMobPassword}
                                placeholder="Enter your confirm password"
                                placeholderTextColor="#000"
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                secureTextEntry={!showConfirmPassword}
                                keyboardType="default"
                                autoCapitalize="none"
                                autoCorrect={false}
                                autoComplete="new-password"
                                textContentType="password"
                            />
                            <TouchableOpacity style={styles.eyeIcon} onPress={() => setShowConfirmPassword((s) => !s)}>
                                <Ionicons name={showConfirmPassword ? 'eye-off' : 'eye'} size={18} color={MAROON} />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={[styles.nextBtnMob, isLoading && styles.nextBtnDisabled]}
                            onPress={handleNext}
                            disabled={isLoading}
                            activeOpacity={0.9}
                        >
                            <Text style={styles.nextBtnMobText}>{isLoading ? 'Sending code...' : 'Next'}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

/* =============== STYLES =============== */
const styles = StyleSheet.create({
    // ---- WEB ----
    pageWeb: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 24,
    },
    cardWeb: {
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E7B9B9',
        backgroundColor: '#fff',
        paddingHorizontal: 18,
        paddingTop: 14,
        paddingBottom: 40,
        ...(Platform.OS === 'web' ? { boxShadow: '0px 4px 12px rgba(0,0,0,0.06)' } : {}),
    },
    headerRowWeb: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 6,
        marginLeft: 6,
        marginTop: 12,
    },
    headerWeb: { fontSize: 16, fontWeight: '600', color: MAROON, marginLeft: 10 },
    webContent: { width: '100%', alignSelf: 'center' },
    logoWeb: { width: 64, height: 64, alignSelf: 'center', marginTop: 16, marginBottom: 12 },

    labelWeb: { color: MAROON, fontWeight: '600', marginTop: 14, marginBottom: 4, fontSize: 13 },

    inputWeb: {
        borderWidth: 1,
        borderColor: MAROON,
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 8,
        paddingRight: 38,
        fontSize: 13,
        color: '#000',
        minHeight: 38,
        ...(Platform.OS === 'web' ? {} : { textAlignVertical: 'center' }),
    },
    inputWebPassword: {
        borderWidth: 1,
        borderColor: MAROON,
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 8,
        paddingRight: 38,
        fontSize: 13,
        color: '#000',
        minHeight: 38,
        ...(Platform.OS === 'web' ? {} : { textAlignVertical: 'center' }),
    },

    nextBtnWeb: {
        marginTop: 18,
        height: 44,
        backgroundColor: MAROON,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    nextBtnWebText: { color: '#fff', fontSize: 14, fontWeight: '600' },

    infoBanner: {
        backgroundColor: '#f8d7da',
        borderColor: '#f5c2c7',
        borderWidth: 1,
        paddingVertical: 8,
        paddingHorizontal: 10,
        borderRadius: 8,
        marginBottom: 12,
        alignSelf: 'stretch',
        marginTop: 8,
    },
    infoText: { color: '#842029', fontSize: 13, fontWeight: '600', textAlign: 'left' },

    errorBanner: {
        backgroundColor: '#fde2e4',
        padding: 8,
        borderRadius: 8,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#f5c2c7',
    },
    errorText: { color: '#842029', fontSize: 13, fontWeight: '500' },

    // ---- MOBILE ----
    pageMobile: { flex: 1, backgroundColor: '#fff' },

    // ScrollView content keeps only horizontal padding; top/bottom are owned by SafeAreaView
    scrollMobile: {
        flexGrow: 1,
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 0,
    },

    mobileWrap: { width: '100%' },

    headerRowMobile: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 6,
        paddingBottom: 10,
    },
    headerMobile: { fontSize: 17, fontWeight: '600', color: MAROON, marginLeft: 12 },

    bodyMobile: { width: '100%', paddingTop: 12, paddingBottom: 12 },
    logoMobile: { width: 100, height: 100, alignSelf: 'center', marginBottom: 18 },

    labelMob: { fontWeight: '600', color: MAROON, marginTop: 12, marginBottom: 6, fontSize: 14 },

    inputMob: {
        borderWidth: 1,
        borderColor: MAROON,
        borderRadius: 8,
        padding: 10,
        paddingRight: 40,
        fontSize: 14,
        color: '#4b4949ff',
        minHeight: 44,
        ...(Platform.OS === 'web' ? {} : { textAlignVertical: 'center' }),
    },
    inputMobPassword: {
        borderWidth: 1,
        borderColor: MAROON,
        borderRadius: 8,
        padding: 10,
        paddingRight: 40,
        fontSize: 14,
        color: '#4b4949ff',
        minHeight: 44,
        ...(Platform.OS === 'web' ? {} : { textAlignVertical: 'center' }),
    },

    passwordWrap: { position: 'relative', pointerEvents: 'box-none' },
    eyeIcon: { position: 'absolute', right: 14, top: 10, pointerEvents: 'auto' },

    nextBtnMob: {
        backgroundColor: MAROON,
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 45,
    },
    nextBtnMobText: { color: '#fff', fontSize: 14, fontWeight: '600' },

    infoBanners: {
        backgroundColor: '#f8d7da',
        borderColor: '#f5c2c7',
        borderWidth: 1,
        height: 52,
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 8,
        marginBottom: 14,
        alignSelf: 'stretch',
        marginTop: 8,
    },
    infoTexts: { color: '#842029', fontSize: 13, fontWeight: '600', textAlign: 'left', marginTop: 6, marginLeft: 9 },

    errorBanners: {
        backgroundColor: '#fde2e4',
        height: 52,
        padding: 10,
        borderRadius: 8,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#f5c2c7',
    },
    errorTexts: { color: '#842029', fontSize: 14, fontWeight: '500', marginTop: 6, marginLeft: 9 },

    nextBtnDisabled: { backgroundColor: '#ccc', opacity: 0.7 },
});
