import * as migration_20261219_115550_initial from './20261219_115550_initial';
import * as migration_20261219_200000_search_and_rls from './20261219_200000_search_and_rls';
import * as migration_20261221_173340_three_sites from './20261221_173340_three_sites';
import * as migration_20261223_000000_read_canadiansme from './20261223_000000_read_canadiansme';
import * as migration_20261223_120000_advertise_form from './20261223_120000_advertise_form';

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
  {
    up: migration_20261223_000000_read_canadiansme.up,
    down: migration_20261223_000000_read_canadiansme.down,
    name: '20261223_000000_read_canadiansme',
  },
  {
    up: migration_20261223_120000_advertise_form.up,
    down: migration_20261223_120000_advertise_form.down,
    name: '20261223_120000_advertise_form',
  },
];
