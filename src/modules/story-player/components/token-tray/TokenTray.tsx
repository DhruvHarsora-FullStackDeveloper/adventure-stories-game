import React from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useTheme } from '../../../../hooks';
import Token from './Token';
import styleSheet from './TokenTrayStyles';
import { TokenTrayDefaultProps, type TokenTrayProps } from './TokenTrayTypes';

/**
 * The TokenTray component: stones or shapes the child can drag to their place, or just tap. Both work.
 * @param {TokenTrayProps} props - The props for the TokenTray component.
 * @returns {React.ReactElement} A React element.
 */
const TokenTray: React.FC<TokenTrayProps> = ({
  tray,
  gaps,
  anyOrder,
  icons,
  labels,
  hint,
  size,
  onOffer,
  customStyle,
  testID = TokenTrayDefaultProps.testID
}) => {
  const { styles } = useTheme(styleSheet);

  return (
    <Animated.View
      entering={FadeInDown.duration(350)}
      exiting={FadeOutDown.duration(250)}
      pointerEvents="box-none"
      testID={testID}
      style={[styles.row, customStyle]}
    >
      <View style={styles.tray}>
        {tray.map((token) => (
          <Token
            key={token}
            token={token}
            picture={icons[token]}
            label={labels[token]}
            gaps={gaps}
            anyOrder={anyOrder}
            size={size}
            nodding={hint === token}
            testID={`${testID}-${token}`}
            onOffer={onOffer}
          />
        ))}
      </View>
    </Animated.View>
  );
};

export default TokenTray;
TokenTray.displayName = 'TokenTray';
