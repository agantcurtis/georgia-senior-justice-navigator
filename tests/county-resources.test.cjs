'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
const data = vm.runInNewContext(`${source.slice(0, source.indexOf('const cases ='))}\n({counties, agingRegions})`);

test('every Georgia county has exactly one regional aging agency', () => {
  assert.equal(data.counties.length, 159);
  assert.equal(new Set(data.counties).size, 159);
  const mappedCounties = data.agingRegions.flatMap((region) => region.counties);
  assert.equal(mappedCounties.length, 159);
  assert.equal(new Set(mappedCounties).size, 159);
  assert.deepEqual([...mappedCounties].sort(), [...data.counties].sort());
  for (const region of data.agingRegions) {
    assert.match(region.phone, /^\d{3}-\d{3}-\d{4}$/);
  }
});

test('counties in different regions have the correct contact', () => {
  for (const [county, title, phone] of [
    ['Fulton', 'Atlanta Regional Area Agency on Aging', '404-463-3333'],
    ['Bibb', 'Middle Georgia Area Agency on Aging', '888-548-1456'],
    ['Chatham', 'Coastal Georgia Area Agency on Aging', '800-580-6860'],
    ['Dooly', 'River Valley Area Agency on Aging', '800-615-4379'],
    ['Ware', 'Southern Georgia Area Agency on Aging', '888-732-4464'],
    ['McDuffie', 'Central Savannah River Area Agency on Aging', '888-922-4464']
  ]) {
    const region = data.agingRegions.find((item) => item.counties.includes(county));
    assert.equal(region?.title, title);
    assert.equal(region?.phone, phone);
  }
});
