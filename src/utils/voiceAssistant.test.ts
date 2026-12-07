import { describe, expect, it } from 'vitest';
import { parseVoiceCommand } from './voiceAssistant';

describe('Tamil and English voice assistant command parser', () => {
  it('routes Tamil and English calculator commands accurately', () => {
    expect(parseVoiceCommand('டிராக்டர்', 'ta')).toMatchObject({
      kind: 'calculator',
      calculatorId: 'tractor',
    });
    expect(parseVoiceCommand('Open land measurement', 'en')).toMatchObject({
      kind: 'calculator',
      calculatorId: 'land-measurement',
    });
    expect(parseVoiceCommand('நிலம் அளவீடு', 'ta')).toMatchObject({
      kind: 'calculator',
      calculatorId: 'land-measurement',
    });
  });

  it('routes Tamil and English smart farming hubs accurately', () => {
    expect(parseVoiceCommand('வானிலை', 'ta')).toMatchObject({
      kind: 'agri-service',
      agriServiceId: 'weather-advisory',
    });
    expect(parseVoiceCommand('மண்டி விலை', 'ta')).toMatchObject({
      kind: 'agri-service',
      agriServiceId: 'market-price',
    });
    expect(parseVoiceCommand('Check crop disease', 'en')).toMatchObject({
      kind: 'agri-service',
      agriServiceId: 'crop-disease',
    });
    expect(parseVoiceCommand('Government scheme subsidy', 'en')).toMatchObject({
      kind: 'agri-service',
      agriServiceId: 'gov-schemes',
    });
  });
});
