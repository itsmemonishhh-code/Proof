import { missions } from './missionData.js';

export class MissionSystem {
  constructor(storySystem) {
    this.story = storySystem;
  }

  current() {
    return missions.find((m) => !this.story.flags[m.doneFlag]) ?? null;
  }

  completedCount() {
    return missions.filter((m) => this.story.flags[m.doneFlag]).length;
  }

  total() {
    return missions.length;
  }
}
