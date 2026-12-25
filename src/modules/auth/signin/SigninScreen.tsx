import React, { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppEnvConst, Strings, SERVER_ENVS, type ServerEnv } from '../../../constants';
import { useTheme } from '../../../hooks';
import { getServerEnv, setServerEnv } from '../../../services';
import { globalMetrics } from '../../../theme';
import { OtpForm } from './otp-form';
import { SigninForm } from './signin-form';
import styleSheet from './SigninStyles';
import useSignin from './useSignin';

const SERVER_ENV_LABELS: Record<ServerEnv, string> = {
  dev: Strings.Auth.serverEnvDev,
  uat: Strings.Auth.serverEnvUat
};

// ponytail: hidden in production builds; there are no production URLs in ServerUrls yet.
const showServerEnvToggle = AppEnvConst.environment !== 'production';

/**
 * The SigninScreen component (source `Login.js` + `Otp.js`): the login step, then the OTP step in
 * the same route once the OTP was sent. Both share the header and card layout.
 * @returns {React.ReactElement} A ReactElement.
 */
export default function SigninScreen(): React.ReactElement {
  const { styles } = useTheme(styleSheet);
  const { top } = useSafeAreaInsets();
  const { otpRequest, backToLogin, form } = useSignin();
  const [serverEnv, setServerEnvState] = useState<ServerEnv>(getServerEnv);

  const onSelectServerEnv = useCallback((env: ServerEnv) => {
    setServerEnv(env);
    setServerEnvState(env);
  }, []);

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { paddingTop: top }]}
      behavior={globalMetrics.isIos ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerSection}>
          {showServerEnvToggle && !otpRequest && (
            <View style={styles.serverEnvRow} accessibilityRole="radiogroup">
              <Text style={styles.serverEnvLabel}>{Strings.Auth.serverEnv}</Text>
              {SERVER_ENVS.map((env) => {
                const selected = env === serverEnv;
                return (
                  <Pressable
                    key={env}
                    style={[styles.serverEnvPill, selected && styles.serverEnvPillSelected]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    accessibilityLabel={`${Strings.Auth.serverEnv} ${SERVER_ENV_LABELS[env]}`}
                    testID={`signin-server-env-${env}`}
                    onPress={() => onSelectServerEnv(env)}
                  >
                    <Text style={[styles.serverEnvText, selected && styles.serverEnvTextSelected]}>
                      {SERVER_ENV_LABELS[env]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
          <Text style={styles.headerTitle} accessibilityRole="header">
            {otpRequest ? Strings.Auth.otpTitle : Strings.Auth.loginTitle}
          </Text>
          <Text style={styles.headerSubtitle}>
            {otpRequest ? Strings.Auth.otpSubtitle : Strings.Auth.loginSubtitle}
          </Text>
        </View>
        <View style={styles.cardContainer}>
          {otpRequest ? (
            <OtpForm identity={otpRequest} onBack={backToLogin} />
          ) : (
            <SigninForm {...form} />
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
