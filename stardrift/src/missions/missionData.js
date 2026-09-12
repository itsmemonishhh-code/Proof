// Mission list is data, not gated logic: MissionSystem simply shows the
// first entry whose `doneFlag` is still false as the current soft hint.
// Order is the common-case chronology; side objectives (HELP) can complete
// out of order without breaking anything, matching the "no punishment"
// design rule.
export const missions = [
  { id: 'm_wake', type: 'DISCOVER', title: 'Something glimmers nearby', hint: 'Drag to move. Hold on anything curious to scan it.', doneFlag: 'discoveredLumiMoth' },
  { id: 'm_follow', type: 'FOLLOW', title: 'Follow the Lumi-Moth', hint: "It's leading somewhere. Stay close.", doneFlag: 'beaconFound' },
  { id: 'm_repair', type: 'REPAIR', title: 'Repair the Beacon', hint: 'Hold on the beacon, then repeat its light pattern.', doneFlag: 'beaconRepaired' },
  { id: 'm_help', type: 'HELP', title: 'Help the Lumi-Moth', hint: 'It looks like it needs you. Hold near it.', doneFlag: 'helpedLumiMoth' },
  { id: 'm_store', type: 'REMEMBER', title: 'Store the Echo', hint: 'Open the Echo Chamber to keep what you found.', doneFlag: 'echoChamberOpened' },
  { id: 'm_plant', type: 'CONNECT', title: 'Plant the Echo of Light', hint: 'Somewhere nearby, something is waiting for it.', doneFlag: 'echoPlanted' },
  { id: 'm_snail', type: 'DISCOVER', title: 'Something unexpected', hint: 'Scan whatever appeared.', doneFlag: 'starSnailDiscovered' },
  { id: 'm_heart', type: 'LIGHT', title: 'Relight the Heart Star', hint: 'The Expanse is ready to remember. Hold on the Heart Star.', doneFlag: 'heartStarLit' },
];
