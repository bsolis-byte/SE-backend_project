import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class MatchingService {
  constructor(private readonly db: DatabaseService) {}

  async recommend(tenantId: number) {
    const [prefsRows] = await this.db.query<any[]>(
      'SELECT * FROM tenant_preferences WHERE tenant_id = ?', [tenantId],
    );
    const pref = prefsRows[0];
    if (!pref) throw new NotFoundException('Create your preference profile first');
    const [properties] = await this.db.query<any[]>(
      `SELECT * FROM properties WHERE availability_status='available' AND approval_status='approved'`,
    );
    const scored = properties.map((p: any) => {
      let score = 0;
      const reasons: string[] = [];
      // Weighted rule-based scoring; total possible score is 100.
      if (!pref.preferred_location || p.location.toLowerCase().includes(pref.preferred_location.toLowerCase())) {
        score += 30; reasons.push('Location matches');
      }
      if (pref.maximum_budget == null || p.monthly_rent <= Number(pref.maximum_budget)) {
        score += 25; reasons.push('Within budget');
      } else if (p.monthly_rent <= Number(pref.maximum_budget) * 1.2) {
        score += 12.5; reasons.push('Slightly above budget');
      }
      if (!pref.preferred_property_type || p.property_type === pref.preferred_property_type) {
        score += 15; reasons.push('Property type matches');
      }
      if (pref.minimum_bedrooms == null || p.bedrooms >= pref.minimum_bedrooms) {
        score += 15; reasons.push('Bedroom requirement met');
      }
      if (pref.preferred_duration_months == null || p.rental_duration_months >= pref.preferred_duration_months) {
        score += 10; reasons.push('Rental duration fits');
      }
      if (pref.furnished_preference === 'any' ||
          (pref.furnished_preference === 'furnished' && Boolean(p.furnished)) ||
          (pref.furnished_preference === 'unfurnished' && !Boolean(p.furnished))) {
        score += 5; reasons.push('Furnishing preference matches');
      }
      return { ...p, compatibility_score: Math.round(score * 10) / 10, match_reasons: reasons };
    });
    // Deterministic ranking: highest compatibility first, then cheaper rent.
    return scored.sort((a: any, b: any) =>
      b.compatibility_score - a.compatibility_score || a.monthly_rent - b.monthly_rent,
    );
  }
}
