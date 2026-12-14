/**
 * Explainable 5-Factor BridgeMatch™ + Smart Alternative Finder.
 * Weights: Skills 40, Experience 25, Rating 15, Budget 15, Availability 5 (Total = 100).
 */

export function scoreMatch({ project, provider, availability, quotePrice }) {
  const reqSkills = (project.skills || []).map((s) => String(s).trim().toLowerCase()).filter(Boolean);
  const provSkills = (provider.skills || []).map((s) => String(s).trim().toLowerCase()).filter(Boolean);
  const bioText = `${provider.bio || ''} ${provider.headline || ''}`.toLowerCase();

  // 1. Skills (40 pts)
  let matchedSkills = [];
  if (reqSkills.length > 0) {
    matchedSkills = reqSkills.filter(
      (req) => provSkills.some((ps) => ps.includes(req) || req.includes(ps)) || bioText.includes(req)
    );
  }
  const skillRatio = reqSkills.length > 0 ? matchedSkills.length / reqSkills.length : 0.7;
  const skillsScore = Math.round(skillRatio * 40);

  // 2. Experience (25 pts)
  const expYears = Number(provider.experienceYears || 0);
  const expTarget = project.experienceLevel === '4+' ? 5 : project.experienceLevel === '2-4' ? 3 : 1.5;
  const experienceScore = Math.min(25, Math.round((expYears / expTarget) * 20 + (provider.completedCount > 0 ? 5 : 0)));

  // 3. Rating (15 pts)
  const rating = Number(provider.ratingAvg || 4.5);
  const ratingScore = Math.min(15, Math.round((rating / 5) * 15));

  // 4. Budget Fit (15 pts)
  const bMin = Number(project.budgetMin || 0);
  const bMax = Number(project.budgetMax || bMin || 10000);
  const estProviderCost = quotePrice || (Number(provider.hourlyRateMin || 700) * 10);
  let budgetScore = 12;
  let budgetReason = 'Fits target budget';
  if (estProviderCost <= bMax && estProviderCost >= bMin * 0.6) {
    budgetScore = 15;
    budgetReason = `Within your ₹${bMin.toLocaleString('en-IN')}–₹${bMax.toLocaleString('en-IN')} budget`;
  } else if (estProviderCost <= bMax * 1.25) {
    budgetScore = 10;
    budgetReason = 'Slightly above target budget — open to counter-offer';
  } else {
    budgetScore = 6;
    budgetReason = 'Higher premium rate than initial range';
  }

  // 5. Availability (5 pts)
  const isBusy = Boolean(availability?.busy);
  const availabilityScore = isBusy ? 1 : 5;

  const total = Math.max(15, Math.min(99, skillsScore + experienceScore + ratingScore + budgetScore + availabilityScore));

  const reasons = [];
  if (matchedSkills.length > 0) {
    reasons.push(`Matches ${matchedSkills.length}/${reqSkills.length || matchedSkills.length} key skills (${matchedSkills.slice(0, 3).join(', ')})`);
  } else if (provSkills.length > 0) {
    reasons.push(`Brings ${provSkills.slice(0, 3).join(', ')} expertise`);
  }
  reasons.push(`${expYears}+ yrs experience${provider.verified ? ' · Verified ID' : ''}`);
  reasons.push(`${rating.toFixed(1)}/5 from ${provider.reviewCount || 0} reviews`);
  reasons.push(budgetReason);
  reasons.push(isBusy ? 'Currently marked busy (alternate slots available)' : 'Available for new bookings');

  return {
    score: total,
    breakdown: {
      skills: skillsScore,
      experience: experienceScore,
      rating: ratingScore,
      budget: budgetScore,
      availability: availabilityScore,
    },
    matchedSkills,
    reasons,
  };
}

export function findSmartAlternatives({ services = [], providers = [], query = '', category = '', city = '' }) {
  const q = String(query || '').trim().toLowerCase();
  const cat = String(category || '').trim().toLowerCase();
  const loc = String(city || '').trim().toLowerCase();

  const scoredServices = services
    .map((svc) => {
      let relevance = 0;
      const reasonTags = [];
      if (cat && svc.category?.toLowerCase() === cat) {
        relevance += 40;
        reasonTags.push(`Same sector (${svc.category})`);
      }
      if (q && (`${svc.title} ${svc.description} ${svc.subcategory} ${(svc.tags || []).join(' ')}`).toLowerCase().includes(q)) {
        relevance += 35;
        reasonTags.push('Matches your search topic');
      }
      if ((svc.workModes || []).includes('remote')) {
        relevance += 15;
        reasonTags.push('Remote available (any city)');
      } else if (loc && svc.city?.toLowerCase() !== loc) {
        relevance += 8;
        reasonTags.push(`Nearby city (${svc.city})`);
      }
      relevance += Math.round((svc.ratingAvg || 4.5) * 2);
      if (reasonTags.length === 0) reasonTags.push('High-rated alternative');
      return { service: svc, relevance, reasonTags };
    })
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, 4);

  const scoredProviders = providers
    .map((p) => ({
      provider: p,
      reason: p.workModes?.includes('remote')
        ? `Remote-ready · ${p.city}`
        : `Verified in ${p.city}`,
    }))
    .slice(0, 4);

  return { services: scoredServices, providers: scoredProviders };
}
