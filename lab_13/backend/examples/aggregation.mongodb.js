use('acoustic_guard');
db.sensors.aggregate([
  { $match: { location: 'Львів' } },
  { $group: { _id: '$status', total: { $sum: 1 } } },
  { $sort: { _id: 1 } }
]);
db.sensors.aggregate([
  { $match: { location: 'Львів' } },
  { $facet: { firstTwo: [{ $sort: { batteryLevel: 1 } }, { $limit: 2 }],
    count: [{ $count: 'total' }] } }
]);
