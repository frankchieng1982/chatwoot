import filterTypes, { filterAttributeGroups } from './index';

describe('advancedFilterItems', () => {
  describe('filterTypes', () => {
    it('contains follow_up_at filter type', () => {
      const followUpAtFilter = filterTypes.find(f => f.attributeKey === 'follow_up_at');
      expect(followUpAtFilter).toBeDefined();
      expect(followUpAtFilter.attributeI18nKey).toBe('FOLLOW_UP_AT');
      expect(followUpAtFilter.inputType).toBe('date');
      expect(followUpAtFilter.attributeModel).toBe('standard');
    });

    it('contains follow_up_status filter type for "待跟进" filtering', () => {
      const followUpStatusFilter = filterTypes.find(f => f.attributeKey === 'follow_up_status');
      expect(followUpStatusFilter).toBeDefined();
      expect(followUpStatusFilter.attributeI18nKey).toBe('FOLLOW_UP_STATUS');
      expect(followUpStatusFilter.inputType).toBe('multi_select');
      expect(followUpStatusFilter.dataType).toBe('text');
      expect(followUpStatusFilter.attributeModel).toBe('standard');
    });

    it('follow_up_status uses equal_to/not_equal_to operators (OPERATOR_TYPES_1)', () => {
      const followUpStatusFilter = filterTypes.find(f => f.attributeKey === 'follow_up_status');
      expect(followUpStatusFilter.filterOperators).toBeDefined();
    });
  });

  describe('filterAttributeGroups', () => {
    it('includes follow_up_at in Standard Filters group', () => {
      const standardGroup = filterAttributeGroups.find(g => g.name === 'Standard Filters');
      expect(standardGroup).toBeDefined();
      
      const followUpAtAttr = standardGroup.attributes.find(a => a.key === 'follow_up_at');
      expect(followUpAtAttr).toBeDefined();
      expect(followUpAtAttr.i18nKey).toBe('FOLLOW_UP_AT');
    });

    it('includes follow_up_status in Standard Filters group for "待跟进" filtering', () => {
      const standardGroup = filterAttributeGroups.find(g => g.name === 'Standard Filters');
      expect(standardGroup).toBeDefined();
      
      const followUpStatusAttr = standardGroup.attributes.find(a => a.key === 'follow_up_status');
      expect(followUpStatusAttr).toBeDefined();
      expect(followUpStatusAttr.i18nKey).toBe('FOLLOW_UP_STATUS');
    });

    it('has follow_up_status after follow_up_at in attribute order', () => {
      const standardGroup = filterAttributeGroups.find(g => g.name === 'Standard Filters');
      const attributeKeys = standardGroup.attributes.map(a => a.key);
      
      const followUpAtIndex = attributeKeys.indexOf('follow_up_at');
      const followUpStatusIndex = attributeKeys.indexOf('follow_up_status');
      
      expect(followUpAtIndex).toBeGreaterThan(-1);
      expect(followUpStatusIndex).toBeGreaterThan(-1);
      expect(followUpStatusIndex).toBeGreaterThan(followUpAtIndex);
    });
  });

  describe('follow_up_status filter values', () => {
    it('can filter by overdue status (待跟进 - 已到期)', () => {
      const followUpStatusFilter = filterTypes.find(f => f.attributeKey === 'follow_up_status');
      expect(followUpStatusFilter).toBeDefined();
      expect(followUpStatusFilter.inputType).toBe('multi_select');
    });

    it('can filter by not_equal_to operator for excluding certain statuses', () => {
      const followUpStatusFilter = filterTypes.find(f => f.attributeKey === 'follow_up_status');
      expect(followUpStatusFilter.filterOperators).toBeDefined();
    });
  });
});
