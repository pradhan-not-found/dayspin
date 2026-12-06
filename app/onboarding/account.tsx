import { router, useLocalSearchParams } from 'expo-router';
import { Eye, EyeOff, Lock, Mail, User as UserIcon } from 'lucide-react-native';
import { useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { StepBar } from '@/components/StepBar';
import { Button, Card, Gap, Headline, Screen, T } from '@/components/ui';
import { AuthError, logIn, signUp } from '@/lib/auth';
import { useAuth } from '@/store/useAuth';
import { useStore } from '@/store/useStore';
import { colors, fonts, radius } from '@/theme';

type Mode = 'signup' | 'login';
type Errors = Partial<Record<'name' | 'email' | 'password' | 'form', string>>;

export default function Account() {
  const params = useLocalSearchParams<{ mode?: Mode }>();
  const [mode, setMode] = useState<Mode>(params.mode === 'login' ? 'login' : 'signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const emailRef = useRef<ComponentRef<typeof TextInput>>(null);
  const passRef = useRef<ComponentRef<typeof TextInput>>(null);
  const startSession = useAuth((s) => s.startSession);

  const submit = async () => {
    if (busy) return;
    setErrors({});
    setBusy(true);
    try {
      const user = mode === 'signup' ? await signUp(name, email, password) : await logIn(email, password);
      await startSession(user);
      router.replace(useStore.getState().settings.onboarded ? '/' : '/onboarding/tasks');
    } catch (e) {
      if (e instanceof AuthError) setErrors({ [e.field]: e.message });
      else setErrors({ form: 'Something went wrong. Please try again.' });
    } finally {
      setBusy(false);
    }
  };

  const signup = mode === 'signup';

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen edges={['top', 'bottom']}>
        <StepBar step={2} total={4} />
        <Gap h={32} />
        <Headline>{signup ? 'Create your *account*.' : 'Welcome *back*.'}</Headline>
        <Gap h={8} />
        <T style={{ color: colors.secondary }}>
          {signup
            ? 'Your tasks and streaks are saved to this account, privately on this device.'
            : 'Log in to pick up your streak where you left it.'}
        </T>
        <Gap h={24} />

        {/* Segmented switch */}
        <View style={s.segment} accessibilityRole="tablist">
          {(['signup', 'login'] as const).map((m) => (
            <Pressable
              key={m}
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === m }}
              onPress={() => {
                setMode(m);
                setErrors({});
              }}
              style={[s.segBtn, mode === m && s.segOn]}
            >
              <Text style={[s.segText, mode === m && { color: colors.ink }]}>{m === 'signup' ? 'Create account' : 'Log in'}</Text>
            </Pressable>
          ))}
        </View>
        <Gap h={16} />

        <Card style={{ gap: 14 }}>
          {signup ? (
            <Animated.View entering={FadeIn.duration(200)}>
              <Field
                icon={UserIcon}
                label="Name"
                value={name}
                onChangeText={setName}
                placeholder="Your first name"
                autoCapitalize="words"
                autoComplete="given-name"
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current?.focus()}
                error={errors.name}
              />
            </Animated.View>
          ) : null}
          <Field
            ref={emailRef}
            icon={Mail}
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            returnKeyType="next"
            onSubmitEditing={() => passRef.current?.focus()}
            error={errors.email}
          />
          <Field
            ref={passRef}
            icon={Lock}
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder={signup ? 'At least 8 characters' : 'Your password'}
            secureTextEntry={!show}
            autoCapitalize="none"
            autoComplete={signup ? 'new-password' : 'current-password'}
            returnKeyType="go"
            onSubmitEditing={submit}
            error={errors.password}
            trailing={
              <Pressable onPress={() => setShow((v) => !v)} hitSlop={10} accessibilityLabel={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff size={18} color={colors.secondary} strokeWidth={1.75} /> : <Eye size={18} color={colors.secondary} strokeWidth={1.75} />}
              </Pressable>
            }
          />
          {errors.form ? (
            <Animated.View entering={FadeInDown.duration(200)} style={s.formError}>
              <Text style={s.formErrorText}>{errors.form}</Text>
            </Animated.View>
          ) : null}
        </Card>

        <Gap h={20} />
        <View>
          <Button title={busy ? '' : signup ? 'Create account' : 'Log in'} onPress={submit} disabled={busy} />
          {busy ? <ActivityIndicator color="#fff" style={StyleSheet.absoluteFill} /> : null}
        </View>
        <Gap h={16} />
        <T v="label" style={{ textAlign: 'center' }}>
          Accounts are stored locally on this device. Nothing is sent to a server.
        </T>
      </Screen>
    </KeyboardAvoidingView>
  );
}

type FieldProps = React.ComponentProps<typeof TextInput> & {
  icon: typeof Mail;
  label: string;
  error?: string;
  trailing?: React.ReactNode;
  ref?: React.Ref<ComponentRef<typeof TextInput>>;
};

function Field({ icon: Icon, label, error, trailing, ref, ...input }: FieldProps) {
  const [focus, setFocus] = useState(false);
  return (
    <View>
      <Text style={s.label}>{label}</Text>
      <View style={[s.field, focus && s.fieldFocus, !!error && s.fieldError]}>
        <Icon size={18} color={focus ? colors.accent : colors.secondary} strokeWidth={1.75} />
        <TextInput
          ref={ref}
          {...input}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          placeholderTextColor="#A0A0AA"
          style={s.input}
          accessibilityLabel={label}
        />
        {trailing}
      </View>
      {error ? <Text style={s.error}>{error}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  segment: { flexDirection: 'row', backgroundColor: 'rgba(11,11,15,0.05)', borderRadius: 14, padding: 4 },
  segBtn: { flex: 1, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  segOn: {
    backgroundColor: '#fff',
    shadowColor: '#0B0B0F',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  segText: { fontFamily: fonts.sansSemi, fontSize: 14, color: colors.secondary },
  label: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.secondary, marginBottom: 6 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 54,
    paddingHorizontal: 16,
    borderRadius: radius.button,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(11,11,15,0.08)',
  },
  fieldFocus: { borderColor: colors.accent, shadowColor: colors.accent, shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 0 } },
  fieldError: { borderColor: colors.ink, borderWidth: 1.5 },
  input: { flex: 1, fontFamily: fonts.sansMedium, fontSize: 16, color: colors.ink, height: '100%', outlineStyle: 'none' } as any,
  error: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.ink, marginTop: 6 },
  formError: { backgroundColor: 'rgba(11,11,15,0.05)', borderRadius: 12, padding: 12, borderLeftWidth: 3, borderLeftColor: colors.ink },
  formErrorText: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.ink },
});
