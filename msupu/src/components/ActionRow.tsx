import React from 'react';
import { StyleSheet, View } from 'react-native';
import { RoundAction } from './ui';
import type { IconName } from './Icon';

export interface ActionDef {
  icon: IconName;
  label: string;
  color: string;
  onPress: () => void;
}

/** Row of four big round buttons under the balance card. */
export function ActionRow({ actions }: { actions: ActionDef[] }) {
  return (
    <View style={styles.row}>
      {actions.map((a) => (
        <RoundAction key={a.label} {...a} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 8 } });
