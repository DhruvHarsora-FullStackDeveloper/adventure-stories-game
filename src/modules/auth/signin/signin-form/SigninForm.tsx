import React from 'react';
import { Image, Pressable, Text, TextInput, View } from 'react-native';
import { Icons } from '../../../../assets';
import { CustomButton } from '../../../../components';
import { AuthConst, Strings } from '../../../../constants';
import { useTheme } from '../../../../hooks';
import { Colors } from '../../../../theme';
import styleSheet from './SigninFormStyles';
import type { SigninFormPropsType } from './SigninFormTypes';
import type { CountryOption } from '../../../../types';

const countryList: CountryOption[] = Object.values(AuthConst.countryOptions);

/**
 * Source `getCountryDisplayName`: "india" → "India".
 * @param {CountryOption} option - country option
 * @returns {string} display name
 */
const getCountryDisplayName = ({ country }: CountryOption): string =>
  `${country.charAt(0).toUpperCase()}${country.slice(1)}`;

/**
 * The login step: phone (with country picker) or email, and the Login button.
 * @param {SigninFormPropsType} props - state and handlers from `useSignin`.
 * @returns {React.ReactElement} The login form.
 */
export default function SigninForm({
  phone,
  email,
  selectedCountry,
  isCountryDropdownVisible,
  loading,
  onPhoneChange,
  onEmailChange,
  onToggleCountryDropdown,
  onCloseCountryDropdown,
  onSelectCountry,
  onLogin
}: SigninFormPropsType): React.ReactElement {
  const { styles, theme } = useTheme(styleSheet);

  return (
    <View>
      <Text style={styles.inputLabel}>{Strings.Auth.labelMobileNumber}</Text>
      <View style={styles.inputContainer}>
        <Pressable
          style={styles.countrySection}
          accessibilityRole="button"
          accessibilityLabel={`${selectedCountry.code} ${getCountryDisplayName(selectedCountry)}`}
          accessibilityState={{ expanded: isCountryDropdownVisible }}
          testID="signin-country-picker"
          onPress={onToggleCountryDropdown}
        >
          <Image style={styles.flagImage} source={selectedCountry.flag} />
          <Text style={styles.countryCodeText}>{selectedCountry.code}</Text>
        </Pressable>
        <TextInput
          style={styles.textInput}
          value={phone}
          keyboardType="number-pad"
          maxLength={selectedCountry.digits}
          placeholder={Strings.Auth.hintMobileNumber}
          placeholderTextColor={Colors[theme]?.shuttleGray}
          editable={!loading}
          accessibilityLabel={Strings.Auth.labelMobileNumber}
          testID="signin-phone-input"
          onChangeText={onPhoneChange}
          onFocus={onCloseCountryDropdown}
        />
      </View>

      {isCountryDropdownVisible && (
        <View style={styles.menu}>
          {countryList.map((country, index) =>
            country.country === selectedCountry.country ? null : (
              <View key={country.country}>
                <Pressable
                  style={styles.option}
                  disabled={loading}
                  accessibilityRole="button"
                  accessibilityLabel={`${country.code} ${getCountryDisplayName(country)}`}
                  testID={`signin-country-${country.country}`}
                  onPress={() => onSelectCountry(country)}
                >
                  <Image style={styles.flagImage} source={country.flag} />
                  <Text style={styles.optionText}>
                    {`${country.code} ${getCountryDisplayName(country)}`}
                  </Text>
                </Pressable>
                {index < countryList.length - 1 && <View style={styles.divider} />}
              </View>
            )
          )}
        </View>
      )}

      <View style={styles.orContainer}>
        <View style={styles.orLine} />
        <Text style={styles.orText}>{Strings.Auth.or}</Text>
        <View style={styles.orLine} />
      </View>

      <Text style={styles.inputLabel}>{Strings.Auth.labelEmailAddress}</Text>
      <View style={styles.inputContainer}>
        <Image style={styles.emailIcon} source={Icons.email} />
        <TextInput
          style={styles.textInput}
          value={email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          placeholder={Strings.Auth.hintEmailAddress}
          placeholderTextColor={Colors[theme]?.shuttleGray}
          editable={!loading}
          accessibilityLabel={Strings.Auth.labelEmailAddress}
          testID="signin-email-input"
          onChangeText={onEmailChange}
          onFocus={onCloseCountryDropdown}
        />
      </View>

      <CustomButton
        loading={loading}
        title={Strings.Auth.btnLogin}
        style={styles.loginButton}
        accessibilityLabel={Strings.Auth.btnLogin}
        testID="signin-login-button"
        onPress={onLogin}
      />
    </View>
  );
}
