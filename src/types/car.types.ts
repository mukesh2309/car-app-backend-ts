import { Prisma } from '@prisma/client';

export type CarWithRelations = Prisma.CarGetPayload<{
  include: {
    brand: true;
    owner: {
      select: {
        id: true;
        fullName: true;
        email: true;
      };
    };
    reviews: {
      select: {
        id: true;
        rating: true;
        comment: true;
        createdAt: true;
        user: {
          select: {
            id: true;
            fullName: true;
          };
        };
      };
      take: 3;
      orderBy: {
        createdAt: 'desc';
      };
    };
  };
}>;

export type CarResponse = Omit<CarWithRelations, 'ownerId' | 'brandId' | 'locationId'> & {
  averageRating?: number;
  reviewCount: number;
};

export interface CreateCarInput {
  name: string;
  subInfo: string;
  features: Prisma.InputJsonValue;
  price: number;
  media: Prisma.InputJsonValue;
  ownerId: string;
  brandId: string;
  locationId: string;
}

export type UpdateCarInput = Partial<CreateCarInput>;

export interface CarAvailabilityInput {
  carId: string;
  startDate: Date;
  endDate: Date;
}

export interface AddBrandInput {
  name: string;
  media?: Prisma.InputJsonValue;
}

export interface SearchCarsOptions {
  query: string;
  limit?: number;
  skip?: number;
}

export interface UpdateBrandInput {
  name?: string;
  media?: Prisma.InputJsonValue;
}

export interface CreateCarData {
  brandId: string;
  model: string;
  year: number;
  price: number;
  color: string;
  mileage: number;
  transmission: string;
  seats: number;
  fuelType: string;
  description: string;
  features: string[];
  isAvailable: boolean;
  ownerId: string;
  images: string[];
}

export interface CreateCarAvailabilityData {
  carId: string;
  startDate: Date;
  endDate: Date;
  pricePerDay: number;
}

export interface CreateBrandData {
  name: string;
  logo?: string;
}

export interface SearchCarParams {
  query: string;
  minPrice?: number;
  maxPrice?: number;
  brandId?: string;
  year?: number;
  fuelType?: string;
  transmission?: string;
}
