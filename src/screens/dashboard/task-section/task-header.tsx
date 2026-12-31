import React from 'react';
import { View } from 'react-native';
import AddIcon from 'react-native-template/assets/icons/add.svg';
import { Button, ScreenHeading } from 'react-native-template/src/components';

import { palette } from '../../../theme/palette';

import { useTaskHeaderStyles } from './task-header.styles';

interface TaskHeaderProps {
  onHeaderButtonPress: () => void;
}

const TaskHeader: React.FC<TaskHeaderProps> = ({ onHeaderButtonPress }) => {
  const styles = useTaskHeaderStyles();

  return (
    <View style={styles.container}>
      <ScreenHeading>Tasks</ScreenHeading>
      <Button
        startEnhancer={<AddIcon width={16} height={16} fill={palette.secondary[50]} />}
        onClick={onHeaderButtonPress}
      >
        Add Task
      </Button>
    </View>
  );
};

export default TaskHeader;
