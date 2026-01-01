import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import {
  CarResponse,
  CreateCarInput,
  UpdateCarInput,
  CarAvailabilityInput,
  AddBrandInput,
  SearchCarsOptions,
  UpdateBrandInput
} from '@/types/car.types';

/**
 * Get all cars with their related data
 */
export const getAllCarsService = async (): Promise<CarResponse[]> => {
  try {
    const cars = await prisma.car.findMany({
      include: {
        brand: true,
        owner: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        reviews: {
          take: 3,
          orderBy: {
            createdAt: 'desc',
          },
          select: {
            id: true,
            rating: true,
            comment: true,
            createdAt: true,
            user: {
              select: {
                id: true,
                fullName: true,
              },
            },
          },
        },
        _count: {
          select: {
            reviews: true,
          },
        },
      },
    });

    return cars.map(({ ownerId, brandId, locationId, reviews, _count, ...car }) => ({
      ...car,
      averageRating: reviews.length > 0 
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
        : undefined,
      reviewCount: _count.reviews,
      reviews,
    }));
  } catch (error) {
    console.error('Error in getAllCarsService:', error);
    throw new Error('Failed to fetch cars');
  }
};

/**
 * Get a single car by ID with its related data
 */
export const getCarByIdService = async (id: string): Promise<CarResponse | null> => {
  try {
    const car = await prisma.car.findUnique({
      where: { id },
      include: {
        brand: true,
        owner: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        reviews: {
          take: 3,
          orderBy: {
            createdAt: 'desc',
          },
          select: {
            id: true,
            rating: true,
            comment: true,
            createdAt: true,
            user: {
              select: {
                id: true,
                fullName: true,
              },
            },
          },
        },
        _count: {
          select: {
            reviews: true,
          },
        },
      },
    });

    if (!car) {
      throw new Error('car.notFound');
    }

    const { ownerId, brandId, locationId, reviews, _count, ...carData } = car;
    
    return {
      ...carData,
      averageRating: reviews.length > 0 
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
        : undefined,
      reviewCount: _count.reviews,
      reviews,
    };
  } catch (error) {
    console.error(`Error in getCarByIdService for id ${id}:`, error);
    throw new Error('car.failedToFetch');
  }
};

/**
 * Create a new car
 */
export const createCarService = async (data: CreateCarInput): Promise<CarResponse> => {
  try {
    const car = await prisma.car.create({
      data: {
        name: data.name,
        subInfo: data.subInfo,
        features: data.features,
        price: data.price,
        media: data.media,
        ownerId: data.ownerId,
        brandId: data.brandId,
        locationId: data.locationId,
      },
      include: {
        brand: true,
        owner: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        reviews: {
          select: {
            id: true,
            rating: true,
            comment: true,
            createdAt: true,
            user: {
              select: {
                id: true,
                fullName: true,
              },
            },
          },
        },
        _count: {
          select: {
            reviews: true,
          },
        },
      },
    });

    const { ownerId, brandId, locationId, reviews, _count, ...carData } = car;
    
    return {
      ...carData,
      averageRating: undefined,
      reviewCount: _count.reviews,
      reviews,
    };
  } catch (error) {
    console.error('Error in createCarService:', error);
    throw new Error('car.failedToCreate');
  }
};

/**
 * Update an existing car
 */
export const updateCarService = async (
  id: string, 
  data: UpdateCarInput
): Promise<CarResponse | null> => {
  try {
    const car = await prisma.car.update({
      where: { id },
      data,
      include: {
        brand: true,
        owner: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        reviews: {
          select: {
            id: true,
            rating: true,
            comment: true,
            createdAt: true,
            user: {
              select: {
                id: true,
                fullName: true,
              },
            },
          },
        },
        _count: {
          select: {
            reviews: true,
          },
        },
      },
    });

    if (!car) {
      throw new Error('car.notFound');
    }

    const { ownerId, brandId, locationId, reviews, _count, ...carData } = car;
    
    return {
      ...carData,
      averageRating: reviews.length > 0 
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
        : undefined,
      reviewCount: _count.reviews,
      reviews,
    };
  } catch (error) {
    console.error(`Error in updateCarService for id ${id}:`, error);
    throw new Error('car.failedToUpdate');
  }
};

/**
 * Delete a car
 */
export const deleteCarService = async (id: string): Promise<boolean> => {
  try {
    await prisma.car.delete({
      where: { id },
    });
    return true;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      throw new Error('car.notFound');
    }
    console.error(`Error in deleteCarService for id ${id}:`, error);
    throw new Error('car.failedToDelete');
  }
};

/**
 * Add car availability
 */

export const addCarAvailabilityService = async (
  data: CarAvailabilityInput
) => {
  try {
    return await prisma.carAvailability.create({
      data: {
        carId: data.carId,
        startDate: data.startDate,
        endDate: data.endDate,
      },
    });
  } catch (error) {
    console.error('Error in addCarAvailabilityService:', error);
    throw new Error('carAvailability.failedToAdd');
  }
};

/**
 * Get car availability
 */
export const getCarAvailabilityService = async (carId: string) => {
  try {
    return await prisma.carAvailability.findMany({
      where: { carId },
      orderBy: { startDate: 'asc' },
    });
  } catch (error) {
    console.error(`Error in getCarAvailabilityService for car ${carId}:`, error);
    throw new Error('carAvailability.failedToFetch');
  }
};

/**
 * Remove car availability
 */
export const removeCarAvailabilityService = async (id: string): Promise<boolean> => {
  try {
    await prisma.carAvailability.delete({
      where: { id },
    });
    return true;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      throw new Error('carAvailability.notFound');
    }
    console.error(`Error in removeCarAvailabilityService for id ${id}:`, error);
    throw new Error('carAvailability.failedToDelete');
  }
};

/**
 * Add a new brand
 */

export const addBrandService = async (data: AddBrandInput) => {
  try {
    return await prisma.brand.create({
      data: {
        name: data.name.trim(),
        media: data.media,
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new Error('brand.alreadyExists');
      }
    }
    console.error('Error in addBrandService:', error);
    throw new Error('brand.failedToAdd');
  }
}

/**
 * Search cars by query
 */

export const searchAllCars = async (options: SearchCarsOptions) => {
  const { query, limit = 10, skip = 0 } = options;
  
  try {
    return await prisma.car.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { subInfo: { contains: query, mode: 'insensitive' } },
        ],
      },
      include: {
        brand: true,
        owner: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        _count: {
          select: { reviews: true },
        },
      },
      take: limit,
      skip,
      orderBy: { createdAt: 'desc' },
    });
  } catch (error) {
    console.error('Error in searchAllCars:', error);
    throw new Error('car.failedToSearch');
  }
};

/**
 * Get all brands
 */
export const getAllBrandsService = async () => {
  try {
    return await prisma.brand.findMany({
      orderBy: { name: 'asc' },
    });
  } catch (error) {
    console.error('Error in getAllBrandsService:', error);
    throw new Error('brand.failedToFetch');
  }
};

/**
 * Get brand by ID
 */
export const getBrandByIdService = async (id: string) => {
  try {
    const brand = await prisma.brand.findUnique({
      where: { id },
    });
    if (!brand) {
      throw new Error('brand.notFound');
    }
    return brand;
  } catch (error) {
    console.error(`Error in getBrandByIdService for id ${id}:`, error);
    throw new Error('brand.failedToFetch');
  }
};

/**
 * Update brand
 */

export const updateBrandService = async (id: string, data: UpdateBrandInput) => {
  try {
    return await prisma.brand.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name.trim() }),
        ...(data.media && { media: data.media }),
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new Error('brand.alreadyExists');
      }
      if (error.code === 'P2025') {
        throw new Error('brand.notFound');
      }
    }
    console.error(`Error in updateBrandService for id ${id}:`, error);
    throw new Error('brand.failedToUpdate');
  }
};

/**
 * Delete brand
 */
export const deleteBrandService = async (id: string): Promise<boolean> => {
  try {
    try {
      await prisma.brand.delete({
        where: { id },
      });
      return true;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new Error('brand.notFound');
        }
        if (error.code === 'P2003') {
          throw new Error('brand.hasAssociatedCars');
        }
      }
      console.error(`Error in deleteBrandService for id ${id}:`, error);
      throw new Error('brand.failedToDelete');
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        throw new Error('brand.notFound');
      }
      if (error.code === 'P2003') {
        throw new Error('brand.hasAssociatedCars');
      }
    }
    console.error(`Error in deleteBrandService for id ${id}:`, error);
    throw new Error('brand.failedToDelete');
  }
};
