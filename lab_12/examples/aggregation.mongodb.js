use('acoustic_guard');
db.sensors.aggregate([
  { $match: { location: 'Львів' } },
  { $group: { _id: '$status', total: { $sum: 1 } } },
  { $sort: { _id: 1 } }
]);
db.sensors.find({ status: 'active', batteryLevel: { $gte: 20 } });
db.sensors.aggregate([
  { $group: { _id: '$status', total: { $sum: 1 } } },
  { $sort: { _id: 1 } }
]);

db.sensors.getIndexes();
db.sensors.find({ location: 'Львів' }).explain('executionStats');
db.sensors.find({ location: 'Львів' })
  .hint({ location: 1 }).explain('executionStats');
