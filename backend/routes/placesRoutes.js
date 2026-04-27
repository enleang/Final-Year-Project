const express = require("express");
const router = express.Router();
const {
  getAllPlaces,
  getPlaceById,
  createPlace,
  updatePlace,
  deletePlace,
} = require("../controllers/placeController");

const {protect}= require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

/**
 * @swagger
 * /api/places:
 *   get:
 *     summary: Get all tourist places
 *     tags: [Places]
 *     responses:
 *       200:
 *         description: List of all places
 */
router.get("/", getAllPlaces);

/**
 * @swagger
 * /api/places/{id}:
 *   get:
 *     summary: Get a place by ID
 *     tags: [Places]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Place ID
 *     responses:
 *       200:
 *         description: Place found
 *       404:
 *         description: Place not found
 */
router.get("/:id", getPlaceById);

/**
 * @swagger
 * /api/places:
 *   post:
 *     summary: Create a new tourist place
 *     tags: [Places]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - state
 *               - category
 *               - description
 *               - coordinates
 *             properties:
 *               name:
 *                 type: string
 *                 example: Petronas Twin Towers
 *               state:
 *                 type: string
 *                 example: Kuala Lumpur
 *               category:
 *                 type: string
 *                 example: City Landmark
 *               description:
 *                 type: string
 *                 example: One of the most famous attractions in Malaysia.
 *               image:
 *                 type: string
 *                 example: https://example.com/petronas.jpg
 *               locationName:
 *                 type: string
 *                 example: Kuala Lumpur City Centre
 *               coordinates:
 *                 type: object
 *                 properties:
 *                   lat:
 *                     type: number
 *                     example: 3.1579
 *                   lng:
 *                     type: number
 *                     example: 101.7116
 *               estimatedCost:
 *                 type: number
 *                 example: 0
 *     responses:
 *       201:
 *         description: Place created successfully
 *       400:
 *         description: Missing required fields
 */

router.post("/",protect,adminOnly,createPlace);
router.put("/:id",protect,adminOnly,updatePlace);
router.delete("/:id",protect,adminOnly, deletePlace);

module.exports = router;