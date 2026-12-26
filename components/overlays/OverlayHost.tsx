import { StyleSheet, View } from 'react-native';

import { AdOverlay } from './AdOverlay';
import { PushBanner, Toast } from './Banners';
import { CardViewer } from './CardViewer';
import { DebugSheet } from './DebugSheet';
import { DepartOverlay } from './DepartOverlay';
import { MailOverlay } from './MailOverlay';
import { NameSheet } from './NameSheet';
import { NewFriendOverlay } from './NewFriendOverlay';
import { RegionSheet } from './RegionSheet';
import { StoreOverlay } from './StoreOverlay';
import { TravelSheet } from './TravelSheet';
import { WelcomeOverlay } from './WelcomeOverlay';

/** Everything that floats above the tabs, in stacking order (later = on top). */
export function OverlayHost() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <TravelSheet />
      <RegionSheet />
      <NameSheet />
      <DebugSheet />
      <DepartOverlay />
      <MailOverlay />
      <CardViewer />
      <StoreOverlay />
      <NewFriendOverlay />
      <AdOverlay />
      <WelcomeOverlay />
      <Toast />
      <PushBanner />
    </View>
  );
}
