/**
 * @swagger
 * /rooms/room-types/{id}/amenities/{amenityId}:
 *   post:
 *     summary: Add an amenity to a room type
 *     tags: [Room Types]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: amenityId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       201:
 *         description: Amenity added successfully
 *       404:
 *         description: Room type or amenity not found
 *   delete:
 *     summary: Remove an amenity from a room type
 *     tags: [Room Types]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: amenityId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Amenity removed successfully
 *       404:
 *         description: Room type or amenity link not found
 */
