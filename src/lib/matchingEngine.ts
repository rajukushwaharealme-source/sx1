import { UserProfile, ProjectRequirement, TalentRecommendation } from "../types";

/**
 * Matching Engine for Talent and Project Requirements
 */

export function calculateMatchScore(talent: UserProfile, requirement: ProjectRequirement): TalentRecommendation {
  let score = 0;
  const reasons: string[] = [];

  // 1. Skill Match (40%)
  const requiredSkills = requirement.description.toLowerCase().split(/[ ,./]+/) || []; // Rough skill extraction if not explicitly typed
  // In a real app, requirement would have a skills array. Let's assume for scoring.
  const talentSkills = talent.skills.map(s => s.toLowerCase());
  
  let skillHits = 0;
  // This is a simple heuristic matching
  talentSkills.forEach(skill => {
    if (requirement.description.toLowerCase().includes(skill)) {
      skillHits++;
    }
  });

  const skillScore = Math.min((skillHits / 3) * 40, 40); // Max 40%
  score += skillScore;
  if (skillScore > 20) reasons.push("Strong skill synchronization");
  else if (skillScore > 0) reasons.push("Partial skill overlap");

  // 2. Budget Compatibility (25%)
  // Talent pricing vs Requirements budgetRange
  // Heuristic: if budgetRange contains talent pricing numbers
  const budgetNum = parseInt(requirement.budgetRange.replace(/[^0-9]/g, ''));
  const talentProjectPrice = talent.pricing?.project || 0;
  const talentHourlyPrice = talent.pricing?.hourly || 0;

  if (talentProjectPrice > 0 && budgetNum > 0) {
    if (talentProjectPrice <= budgetNum) {
      score += 25;
      reasons.push("Budget-optimized pricing");
    } else if (talentProjectPrice <= budgetNum * 1.25) {
      score += 15;
      reasons.push("Slightly premium budget fit");
    }
  } else {
    // Default partial score if pricing hidden
    score += 15;
    reasons.push("Baseline budget alignment");
  }

  // 3. Category Match (15%)
  if (talent.category === requirement.type || requirement.description.toLowerCase().includes(talent.category?.toLowerCase() || "")) {
    score += 15;
    reasons.push(`${talent.category} specialization`);
  }

  // 4. Performance & Rating (10%)
  if (talent.stats?.rating && talent.stats.rating >= 4.5) {
    score += 10;
    reasons.push("Elite performance history");
  } else if (talent.stats?.rating && talent.stats.rating >= 4.0) {
    score += 5;
    reasons.push("Proven track record");
  }

  // 5. Volume/Capacity (10%)
  if (talent.stats?.completedProjects && talent.stats.completedProjects > 10) {
    score += 10;
    reasons.push("High-volume throughput");
  } else {
    score += 5;
  }

  return {
    talentId: talent.uid,
    matchScore: Math.round(score),
    reasons: reasons.slice(0, 3), // Top 3 reasons
    status: "suggested",
    timestamp: new Date().toISOString()
  };
}

export function getRecommendedTalent(requirement: ProjectRequirement, allTalent: UserProfile[]): TalentRecommendation[] {
  return allTalent
    .map(talent => calculateMatchScore(talent, requirement))
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 5); // Return top 5
}
