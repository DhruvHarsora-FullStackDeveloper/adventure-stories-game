import React from 'react';
import { View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { useTheme } from '../../../../hooks';
import StackedCard from './StackedCard';
import styleSheet from './StoryStackStyles';
import { StoryStackDefaultProps, type StoryStackProps } from './StoryStackTypes';
import { useStoryStack } from './useStoryStack';

/**
 * The StoryStack component: the stories as a stack of cards. A swipe to the left or right, or a tap
 * on a card further back, brings another one to the front. A tap on the front card plays it.
 * @param {StoryStackProps} props - The props for the StoryStack component.
 * @returns {React.ReactElement} A React element.
 */
const StoryStack: React.FC<StoryStackProps> = (props) => {
  const { stories, customStyle, testID = StoryStackDefaultProps.testID } = props;
  const { styles } = useTheme(styleSheet);
  const { count, width, stackWidth, turn, pan, press } = useStoryStack(props);

  return (
    <GestureDetector gesture={pan}>
      <View collapsable={false} style={[styles.stack, { width: stackWidth }, customStyle]}>
        {stories.map((story, i) => (
          <StackedCard
            key={story.id}
            story={story}
            index={i}
            count={count}
            width={width}
            turn={turn}
            onPress={press}
            testID={`${testID}-${story.id}`}
          />
        ))}
      </View>
    </GestureDetector>
  );
};

export default StoryStack;
StoryStack.displayName = 'StoryStack';
