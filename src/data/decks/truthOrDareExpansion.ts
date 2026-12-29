import { Card } from '@/constants/types';

const appPrompt = (id: string, text: string, category: 'Truths' | 'Dares', tier: 'Chill' | 'Party' | 'Bold'): Card => ({
  id,
  text,
  category,
  deck: 'truth-or-dare',
  intensity: tier === 'Chill' ? 'Chill' : tier === 'Party' ? 'Wild' : 'Spicy',
  tier,
  custom: false,
});

const friendPrompt = (id: string, text: string, category: 'Friend Group Truths' | 'Friend Group Dares', tier: 'Chill' | 'Party' | 'Bold'): Card => ({
  id,
  text,
  category,
  deck: 'truth-or-dare',
  intensity: tier === 'Chill' ? 'Chill' : tier === 'Party' ? 'Wild' : 'Spicy',
  tier,
  custom: false,
});

export const truthOrDareExpansion: Card[] = [
  appPrompt('todx-001', 'Which small thing instantly improves your day?', 'Truths', 'Chill'),
  appPrompt('todx-002', 'What song do you know almost every word to?', 'Truths', 'Chill'),
  appPrompt('todx-003', 'What is a food you would happily eat every week?', 'Truths', 'Chill'),
  appPrompt('todx-004', 'What is the funniest thing you believed as a child?', 'Truths', 'Party'),
  appPrompt('todx-005', 'What is the strangest item in your bag right now?', 'Truths', 'Party'),
  appPrompt('todx-006', 'What harmless habit do your friends tease you about?', 'Truths', 'Party'),
  appPrompt('todx-007', 'What is a moment you still replay because it was awkward?', 'Truths', 'Bold'),
  appPrompt('todx-008', 'What is a compliment you secretly remember?', 'Truths', 'Bold'),
  appPrompt('todx-009', 'What is a silly excuse you have used to avoid a plan?', 'Truths', 'Bold'),
  appPrompt('todx-010', 'What would your friends say is your most predictable move?', 'Truths', 'Party'),
  appPrompt('todx-011', 'Which everyday task do you put off for far too long?', 'Truths', 'Chill'),
  appPrompt('todx-012', 'What is one thing you wish you were better at?', 'Truths', 'Bold'),
  appPrompt('todx-013', 'Give a five-second weather report about this room', 'Dares', 'Chill'),
  appPrompt('todx-014', 'Invent a handshake with the player on your right', 'Dares', 'Chill'),
  appPrompt('todx-015', 'Describe your next sip like a food critic', 'Dares', 'Chill'),
  appPrompt('todx-016', 'Narrate your next three moves like a sports commentator', 'Dares', 'Party'),
  appPrompt('todx-017', 'Act out a robot trying to make a cup of tea', 'Dares', 'Party'),
  appPrompt('todx-018', 'Make up a jingle for the nearest object', 'Dares', 'Party'),
  appPrompt('todx-019', 'Give an over-the-top award speech for getting through today', 'Dares', 'Bold'),
  appPrompt('todx-020', 'Mime a full conversation with an invisible parrot', 'Dares', 'Bold'),
  appPrompt('todx-021', 'Do a slow-motion celebration for an imaginary win', 'Dares', 'Bold'),
  appPrompt('todx-022', 'Say a tongue twister twice, faster the second time', 'Dares', 'Party'),
  appPrompt('todx-023', 'Make up a new dance move and teach it to the group', 'Dares', 'Party'),
  appPrompt('todx-024', 'Introduce yourself as a very serious museum guide', 'Dares', 'Chill'),
];

export const friendGroupPromptExpansion: Card[] = [
  friendPrompt('fgx-001', 'Who here would you trust to plan a surprise day out?', 'Friend Group Truths', 'Chill'),
  friendPrompt('fgx-002', 'Which friend has the most recognizable laugh?', 'Friend Group Truths', 'Chill'),
  friendPrompt('fgx-003', 'Who in this group is best at making a quiet room lively?', 'Friend Group Truths', 'Party'),
  friendPrompt('fgx-004', 'What is a group memory that still makes you smile?', 'Friend Group Truths', 'Party'),
  friendPrompt('fgx-005', 'Who would you pick as your teammate for a quiz night?', 'Friend Group Truths', 'Chill'),
  friendPrompt('fgx-006', 'Which friend has given you the most useful advice?', 'Friend Group Truths', 'Bold'),
  friendPrompt('fgx-007', 'What is one kind thing someone here did that you remember?', 'Friend Group Truths', 'Bold'),
  friendPrompt('fgx-008', 'Who is most likely to arrive with snacks for everyone?', 'Friend Group Truths', 'Party'),
  friendPrompt('fgx-009', 'Lead the group in a ten-second imaginary parade', 'Friend Group Dares', 'Chill'),
  friendPrompt('fgx-010', 'Give the person opposite you a sincere, specific compliment', 'Friend Group Dares', 'Chill'),
  friendPrompt('fgx-011', 'Get the group to clap a rhythm and conduct the finale', 'Friend Group Dares', 'Party'),
  friendPrompt('fgx-012', 'Act out a shared memory and let the group guess it', 'Friend Group Dares', 'Party'),
  friendPrompt('fgx-013', 'Create a team name and have everyone announce it', 'Friend Group Dares', 'Bold'),
  friendPrompt('fgx-014', 'Let the group choose an object for your dramatic product pitch', 'Friend Group Dares', 'Bold'),
  friendPrompt('fgx-015', 'Start a group pose and hold it for a countdown of five', 'Friend Group Dares', 'Party'),
  friendPrompt('fgx-016', 'Give a one-sentence acceptance speech on behalf of the group', 'Friend Group Dares', 'Chill'),
];
