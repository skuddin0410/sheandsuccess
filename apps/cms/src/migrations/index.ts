import * as migration_20261219_115550_initial from './20261219_115550_initial';
import * as migration_20261219_200000_search_and_rls from './20261219_200000_search_and_rls';
import * as migration_20261221_173340_three_sites from './20261221_173340_three_sites';

export const migrations = [
  {
    up: migration_20261219_115550_initial.up,
    down: migration_20261219_115550_initial.down,
    name: '20261219_115550_initial',
  },
  {
    up: migration_20261219_200000_search_and_rls.up,
    down: migration_20261219_200000_search_and_rls.down,
    name: '20261219_200000_search_and_rls',
  },
  {
    up: migration_20261221_173340_three_sites.up,
    down: migration_20261221_173340_three_sites.down,
    name: '20261221_173340_three_sites'
  },
];
